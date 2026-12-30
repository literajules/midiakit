"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/Language";
import { audienceFields, instagramTotals } from "@/components/mediaKitData";
import { visibleProjects, type ProjectCase } from "@/components/CozyCorner/DesktopPOV/projects";
import type { OfferType } from "@/components/QuickNav/QuickNav";
import FichaModal from "@/components/Quarto/FichaModal";
import SceneModal from "@/components/SceneModal/SceneModal";
import FloatingStatOrbs from "./FloatingStatOrbs";
import "./QuickAccess.css";

const projects = visibleProjects.filter((project) => Boolean(project.brand));
// Both O.U.i Paris deliverables are separate gallery entries; the case still opens both.
const galleryItems = projects.flatMap((project) =>
  project.id === "oui-paris" && (project.deliveries?.length ?? 0) > 1
    ? project.deliveries!.map((_, deliveryIndex) => ({ project, deliveryIndex }))
    : [{ project, deliveryIndex: 0 }]
);
const navigation = [
  ["portfolio", "Trabalhos", "Work"],
  ["metrics", "Resultados", "Results"],
  ["audience", "Audiência", "Audience"],
  ["brands", "Marcas", "Brands"],
  ["formats", "Entregas", "Services"],
  ["contact", "Contato", "Contact"],
] as const;

const AUDIENCE_PCT = [97.2, 73.6, 42, 95.6];
const COLLAB_FORMATS: Record<OfferType, [string, string][]> = {
  influ: [
    ["Reels & TikTok", "Reels & TikTok"],
    ["Stories e carrosséis", "Stories & carousels"],
    ["Conteúdo recorrente", "Ongoing content"],
    ["Embaixadoria de marca", "Brand ambassadorship"],
    ["Eventos, viagens e ativações", "Events, travel & activations"],
    ["Narrativas integradas", "Integrated storytelling"],
  ],
  ugc: [
    ["Vídeos UGC", "UGC videos"],
    ["Unboxing, review e demonstração", "Unboxing, reviews & demos"],
    ["Criativos para anúncios", "Paid-media creatives"],
    ["Roteiros e variações de hooks", "Scripts & hook variations"],
    ["Fotografia e B-roll", "Photography & B-roll"],
    ["Conteúdo recorrente para marcas", "Ongoing brand content"],
  ],
};

function CampaignCard({ project, deliveryIndex, onSelect, onKeyboardFocus, t }: {
  project: ProjectCase;
  deliveryIndex: number;
  onSelect: () => void;
  onKeyboardFocus: () => void;
  t: (pt: string, en: string) => string;
}) {
  const player = useRef<HTMLVideoElement>(null);
  const frame = project.deliveries?.[deliveryIndex]?.videoUrl ?? project.videoUrl;
  const fallback = project.deliveries?.[deliveryIndex]?.posterUrl ?? project.imageUrl;
  const [near, setNear] = useState(false);
  const [firstFrame, setFirstFrame] = useState(false);
  const [hovered, setHovered] = useState(false);
  // A representative intro frame while per-video title timestamps are reviewed.
  const coverAt = (video: HTMLVideoElement) => Math.min(1.1, Number.isFinite(video.duration) ? Math.max(0, video.duration - 0.08) : 1.1);
  const keepPoster = project.id === "md-vinyl" && Boolean(fallback);

  useEffect(() => {
    if (!frame) return;
    const video = player.current;
    if (!video) return;
    if (!("IntersectionObserver" in window)) { setNear(true); return; }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setNear(true);
        observer.disconnect();
      }
    }, { rootMargin: "450px 0px", threshold: 0 });
    observer.observe(video);
    return () => observer.disconnect();
  }, [frame]);

  const reset = () => {
    const video = player.current;
    if (!video) return;
    video.pause();
    try { if (video.readyState >= 2) video.currentTime = coverAt(video); } catch {}
  };
  const play = () => {
    const video = player.current;
    if (!video || !firstFrame || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    void video.play().catch(() => undefined);
  };

  return (
    <button type="button" data-reveal-item className="editorial-kit__project"
      onClick={onSelect} onMouseEnter={() => { setHovered(true); play(); }} onMouseLeave={() => { setHovered(false); reset(); }} onFocus={(event) => { setHovered(true); play(); if (event.currentTarget.matches(":focus-visible")) onKeyboardFocus(); }} onBlur={() => { setHovered(false); reset(); }}
      aria-label={t("Ver campanha: ", "View campaign: ") + project.brand}>
      <span className="editorial-kit__project-cover">
        {fallback && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={fallback} alt="" loading="lazy" className="editorial-kit__fallback" />
        )}
        {frame && (
          <video ref={player} src={near ? frame : undefined} preload={near ? "auto" : "none"}
            muted playsInline loop aria-hidden="true" tabIndex={-1}
            className={firstFrame && (!keepPoster || hovered) ? "has-first-frame" : ""}
            onLoadedData={(event) => {
              const video = event.currentTarget;
              try {
                if (video.duration > 0.06) video.currentTime = coverAt(video);
                else setFirstFrame(true);
              } catch { setFirstFrame(true); }
            }}
            onSeeked={() => setFirstFrame(true)}
          />
        )}
        <span className="editorial-kit__project-open" aria-hidden="true">↗</span>
      </span>
      <span className="editorial-kit__project-caption">
        <strong>{project.brand}</strong>
        <span>{project.id === "oui-paris" ? "TikTok · 0" + (deliveryIndex + 1) : (project.format ?? t("Campanha", "Campaign"))} <span aria-hidden="true">·</span> {t("Ver case", "View case")}</span>
      </span>
    </button>
  );
}

function BrandLogo({ project }: { project: ProjectCase }) {
  return (
    <span className={"editorial-kit__logo-wrap" + (project.id === "maracugina" ? " is-maracugina" : "")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {project.imageUrl && <img src={project.imageUrl} alt="" loading="lazy" />}
    </span>
  );
}

export default function QuickAccess({ onRoom }: { onRoom: () => void }) {
  const { t, language, setLanguage } = useLanguage();
  const [selected, setSelected] = useState<ProjectCase | null>(null);
  const [selectedDeliveryIndex, setSelectedDeliveryIndex] = useState(0);
  const [contact, setContact] = useState(false);
  const [offerType, setOfferType] = useState<OfferType>("influ");
  const [brandPaused, setBrandPaused] = useState(false);
  const portfolioSectionRef = useRef<HTMLElement>(null);
  const portfolioStageRef = useRef<HTMLDivElement>(null);
  const portfolioViewportRef = useRef<HTMLDivElement>(null);
  const portfolioTrackRef = useRef<HTMLDivElement>(null);
  const portfolioProgressRef = useRef<HTMLSpanElement>(null);
  const { followers, views, viewers } = instagramTotals(t);
  const audience = audienceFields(t);
  const baseDeliveries = selected?.deliveries ?? (selected?.videoUrl
    ? [{ title: selected.brand ?? "Video", videoUrl: selected.videoUrl, posterUrl: undefined }] : []);
  const deliveries = selectedDeliveryIndex > 0 && selected?.deliveries?.[selectedDeliveryIndex]
    ? [selected.deliveries[selectedDeliveryIndex], ...selected.deliveries.filter((_, i) => i !== selectedDeliveryIndex)]
    : baseDeliveries;
  const openCase = (project: ProjectCase, deliveryIndex = 0) => {
    setSelectedDeliveryIndex(deliveryIndex);
    setSelected(project);
  };
  const bringFocusIntoView = (index: number) => {
    const section = portfolioSectionRef.current;
    const stage = portfolioStageRef.current;
    const viewport = portfolioViewportRef.current;
    const track = portfolioTrackRef.current;
    if (!section || !stage || !viewport || !track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = Array.from(track.children) as HTMLElement[];
    const card = cards[index], first = cards[0];
    if (!card || !first) return;
    const travel = Math.max(1, track.scrollWidth - viewport.clientWidth);
    const localX = Math.max(0, card.offsetLeft - first.offsetLeft - (viewport.clientWidth - card.clientWidth) * .5);
    const progress = Math.min(1, localX / travel);
    const stickyTop = parseFloat(section.style.getPropertyValue("--portfolio-sticky-top")) || 0;
    const sectionY = section.getBoundingClientRect().top + window.scrollY;
    const scrollRange = section.offsetHeight - stage.offsetHeight;
    window.scrollTo({ top: sectionY - stickyTop + scrollRange * progress, behavior: "smooth" });
  };

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".editorial-kit [data-reveal], .editorial-kit [data-reveal-item]"));
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -20px 0px" });
    nodes.forEach((node) => { if (!node.classList.contains("is-visible")) observer.observe(node); });
    return () => observer.disconnect();
  }, [offerType]);

  // A vertical scroll advances the sticky horizontal chapter; after the last
  // case, the normal document scroll continues. Never hijack wheel events.
  useEffect(() => {
    const section = portfolioSectionRef.current;
    const stage = portfolioStageRef.current;
    const viewport = portfolioViewportRef.current;
    const track = portfolioTrackRef.current;
    const progressBar = portfolioProgressRef.current;
    if (!section || !stage || !viewport || !track || !progressBar) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let travel = 0;
    let rafId = 0;
    let disposed = false;

    const update = () => {
      rafId = 0;
      if (reducedMotion.matches) return;
      const top = parseFloat(section.style.getPropertyValue("--portfolio-sticky-top")) || 0;
      const distance = Math.max(1, section.offsetHeight - stage.offsetHeight);
      const progress = Math.min(1, Math.max(0, (top - section.getBoundingClientRect().top) / distance));
      track.style.transform = "translate3d(" + (-progress * travel).toFixed(2) + "px, 0, 0)";
      progressBar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    };
    const updateOnFrame = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    const measure = () => {
      if (disposed) return;
      const header = document.querySelector<HTMLElement>(".editorial-kit__header");
      const top = Math.ceil(header?.getBoundingClientRect().height ?? 75) + 4;
      section.style.setProperty("--portfolio-sticky-top", top + "px");
      if (reducedMotion.matches) {
        section.style.removeProperty("height");
        track.style.removeProperty("transform");
        progressBar.style.removeProperty("transform");
        return;
      }
      travel = Math.max(0, track.scrollWidth - viewport.clientWidth);
      const extra = Math.max(48, Math.round(window.innerHeight * .12));
      section.style.height = Math.ceil(stage.getBoundingClientRect().height + travel + extra) + "px";
      updateOnFrame();
    };
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(stage);
    resizeObserver.observe(viewport);
    resizeObserver.observe(track);
    window.addEventListener("scroll", updateOnFrame, { passive: true });
    window.addEventListener("resize", measure);
    reducedMotion.addEventListener("change", measure);
    void document.fonts.ready.then(measure);
    measure();
    return () => {
      disposed = true;
      resizeObserver.disconnect();
      window.removeEventListener("scroll", updateOnFrame);
      window.removeEventListener("resize", measure);
      reducedMotion.removeEventListener("change", measure);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div id="kit-start" className="editorial-kit">
      <header className="editorial-kit__header">
        <a href="#kit-start" className="editorial-kit__name" aria-label="Literajules — início">litera<em>jules.</em></a>
        <nav aria-label={t("Navegação do mídia kit", "Media kit navigation")}>
          {navigation.map(([id, pt, en]) => <a key={id} href={"#" + id}>{t(pt, en)}</a>)}
        </nav>
        <div className="editorial-kit__utilities">
          <div className="editorial-kit__languages" role="group" aria-label={t("Idioma", "Language")}>
            <button type="button" lang="pt-BR" aria-pressed={language === "pt"} onClick={() => setLanguage("pt")}>PT</button>
            <button type="button" lang="en" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button>
          </div>
          <button type="button" className="editorial-kit__room-link" onClick={onRoom}>{t("O quarto", "The room")} <span aria-hidden="true">↗</span></button>
        </div>
      </header>

      <main className="editorial-kit__main">
        <section className="editorial-kit__hero" aria-labelledby="kit-title">
          <div className="editorial-kit__intro">
            <p className="editorial-kit__eyebrow">{t("CRIADORA DE CONTEÚDO · DIREÇÃO CRIATIVA", "CONTENT CREATOR · CREATIVE DIRECTION")}</p>
            <h1 id="kit-title">{t("portfólio", "creative")} <em>{t("& mídia kit.", "portfolio.")}</em></h1>
            <p className="editorial-kit__intro-text">{t("Conteúdos com personalidade, direção criativa e histórias que aproximam marcas de pessoas.", "Personality-led content, creative direction and stories that bring brands closer to people.")}</p>
            <div className="editorial-kit__hero-actions">
              <a className="editorial-kit__primary-action" href="#portfolio">{t("Explorar trabalhos", "Explore work")} <span aria-hidden="true">↘</span></a>
              <button type="button" onClick={() => setContact(true)}>{t("Vamos conversar", "Let's talk")} ↗</button>
            </div>
          </div>
          <figure className="editorial-kit__portrait">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/editorial/jules-hero-portrait.webp" alt={t("Retrato de Júlia", "Portrait of Júlia")} fetchPriority="high" />
          </figure>
          <span className="editorial-kit__hero-line" aria-hidden="true" />
        </section>

        <section id="portfolio" ref={portfolioSectionRef} className="editorial-kit__section editorial-kit__portfolio" data-reveal>
          <div className="editorial-kit__portfolio-stage" ref={portfolioStageRef}>
            <div className="editorial-kit__section-head editorial-kit__portfolio-heading">
              <div>
                <p className="editorial-kit__kicker">01 / {t("Trabalhos selecionados", "Selected work")}</p>
                <h2>the <em>jules edit.</em></h2>
              </div>
              <span className="editorial-kit__section-aside">{t("um pouco da minha criação, do meu olhar.", "a little of what I create, through my lens.")}</span>
            </div>
            <div className="editorial-kit__portfolio-viewport" ref={portfolioViewportRef}>
              <div className="editorial-kit__work-grid" ref={portfolioTrackRef}>
                {galleryItems.map(({ project, deliveryIndex }, index) => (
                  <CampaignCard key={project.id + "-" + deliveryIndex}
                    project={project} deliveryIndex={deliveryIndex} t={t}
                    onKeyboardFocus={() => bringFocusIntoView(index)}
                    onSelect={() => openCase(project, deliveryIndex)} />
                ))}
              </div>
            </div>
            <div className="editorial-kit__portfolio-bottom" aria-hidden="true">
              <span>01</span>
              <div className="editorial-kit__portfolio-progress"><span ref={portfolioProgressRef} /></div>
              <span>{String(galleryItems.length).padStart(2, "0")}</span>
            </div>
          </div>
        </section>

        <section id="metrics" className="editorial-kit__section editorial-kit__results" data-reveal>
          <FloatingStatOrbs />
          <div className="editorial-kit__section-head">
            <div>
              <p className="editorial-kit__kicker">02 / {t("Resultados", "Results")}</p>
              <h2>{t("a história em", "the story in")} <em>{t("números.", "numbers.")}</em></h2>
            </div>
            <a className="editorial-kit__section-aside editorial-kit__inline-link" href="https://www.instagram.com/literajules/" target="_blank" rel="noreferrer">@literajules ↗</a>
          </div>
          <div className="editorial-kit__results-three">
            <div className="editorial-kit__hero-stat">
              <strong>{followers.value}</strong>
              <span>{followers.label}</span>
            </div>
            <div className="editorial-kit__hero-stat">
              <strong>{views.value}</strong>
              <span>{t("visualizações nos últimos 30 dias", "views in the last 30 days")}</span>
            </div>
            <div className="editorial-kit__hero-stat">
              <strong>{viewers.value}</strong>
              <span>{t("visualizadores nos últimos 30 dias", "unique viewers in the last 30 days")}</span>
            </div>
          </div>
        </section>

        <section id="audience" className="editorial-kit__section editorial-kit__audience" data-reveal>
          <div className="editorial-kit__section-head">
            <div>
              <p className="editorial-kit__kicker">03 / {t("Comunidade", "Community")}</p>
              <h2>{t("quem está", "who's")} <em>{t("por aqui.", "here.")}</em></h2>
            </div>
          </div>
          <div className="editorial-kit__audience-layout">
            <div className="editorial-kit__audience-donuts">
              {[0, 3].map((index) => <div className="editorial-kit__donut-item" key={index}>
                <div className="editorial-kit__donut" role="img" aria-label={audience[index].label + ": " + audience[index].value}
                  style={{ background: "conic-gradient(var(--kit-wine) 0% " + AUDIENCE_PCT[index] + "%, #e6d8d3 " + AUDIENCE_PCT[index] + "% 100%)" }}>
                  <span>{audience[index].value}</span>
                </div>
                <strong>{audience[index].label}</strong>
                {audience[index].description && <small>{audience[index].description}</small>}
              </div>)}
            </div>
            <div className="editorial-kit__age-breakdown">
              <h3>{t("Distribuição etária", "Age distribution")}</h3>
              {[1, 2].map((index) => <div className="editorial-kit__age-row" key={index}>
                <div><span>{audience[index].label}</span><strong>{audience[index].value}</strong></div>
                <div className="editorial-kit__performance-track" role="img" aria-label={audience[index].label + ": " + audience[index].value}>
                  <i style={{ width: AUDIENCE_PCT[index] + "%" }} />
                </div>
                {audience[index].description && <small>{audience[index].description}</small>}
              </div>)}
              <p className="editorial-kit__age-note">{t("A faixa de 25–34 anos está incluída no total de 18–34 anos.", "Ages 25–34 are included within the 18–34 range.")}</p>
            </div>
          </div>
        </section>

        <section id="brands" className="editorial-kit__section editorial-kit__brands-section" data-reveal>
          <div className="editorial-kit__section-head">
            <div>
              <p className="editorial-kit__kicker">04 / {t("Colaborações", "Collaborations")}</p>
              <h2>{t("boas histórias,", "good stories,")} <em>{t("boas companhias.", "great company.")}</em></h2>
            </div>
          </div>
          <div className={"editorial-kit__brands-viewport" + (brandPaused ? " is-paused" : "")}
            role="region" aria-label={t("Marcas com quem já trabalhei", "Brands I've worked with")}
            onMouseEnter={() => setBrandPaused(true)} onMouseLeave={() => setBrandPaused(false)}
            onFocusCapture={() => setBrandPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setBrandPaused(false); }}>
            <div className="editorial-kit__brands-track">
              <div className="editorial-kit__brands-group">
                {projects.map((project) => (
                  <button className="editorial-kit__brand" type="button" key={project.id}
                    onClick={() => openCase(project)} aria-label={t("Ver campanha: ", "View campaign: ") + project.brand}>
                    <BrandLogo project={project} />
                  </button>
                ))}
              </div>
              <div className="editorial-kit__brands-group" aria-hidden="true">
                {projects.map((project) => <div className="editorial-kit__brand" key={project.id}>
                  <BrandLogo project={project} /><span>{project.brand}</span>
                </div>)}
              </div>
            </div>
          </div>
        </section>

        <section id="formats" className="editorial-kit__section editorial-kit__formats" data-reveal>
          <div className="editorial-kit__section-head">
            <div>
              <p className="editorial-kit__kicker">05 / {t("Colaborações", "Collaborations")}</p>
              <h2>{t("vamos criar", "let's create")} <em>{t("juntos.", "together.")}</em></h2>
            </div>
          </div>
          <div className="editorial-kit__services">
            <div className="editorial-kit__services-intro">
              <p className="editorial-kit__small-title">{t("O que eu faço", "What I do")}</p>
              <div className="editorial-kit__skills" aria-label={t("Serviços criativos", "Creative services")}>
                <span>{t("Roteiro", "Scriptwriting")}</span>
                <span>{t("Edição de vídeo", "Video editing")}</span>
                <span>{t("Direção criativa", "Creative direction")}</span>
                <span>{t("Produção de conteúdo", "Content production")}</span>
              </div>
              <p className="editorial-kit__services-note">{t("Também estou aberta a ideias e formatos construídos junto com a marca.", "I'm also open to new ideas and custom formats developed with brands.")}</p>
            </div>
            <div className="editorial-kit__services-options">
              <div className="editorial-kit__offers-head">
                <p className="editorial-kit__small-title">{t("Como podemos colaborar", "Ways we can collaborate")}</p>
                <div className="editorial-kit__tabs" role="group" aria-label={t("Tipo de parceria", "Collaboration type")}>
                  <button type="button" aria-pressed={offerType === "influ"} onClick={() => setOfferType("influ")}>Influencer</button>
                  <button type="button" aria-pressed={offerType === "ugc"} onClick={() => setOfferType("ugc")}>UGC</button>
                </div>
              </div>
              <p className="editorial-kit__offer-description">{offerType === "influ"
                ? t("Conteúdo publicado nos meus canais.", "Content published on my channels.")
                : t("Conteúdo criado para os canais da marca.", "Content created for brand channels.")}</p>
              <ul className="editorial-kit__service-tags" key={offerType}>
                {COLLAB_FORMATS[offerType].map(([pt, en]) => <li key={pt}>{t(pt, en)}</li>)}
              </ul>
            </div>
          </div>
          <div className="editorial-kit__services-invite">
            <p>{t("Me conta sua ideia, os objetivos e os prazos. Quanto mais contexto, mais alinhada será nossa criação.", "Tell me your idea, goals and timeline. The more context you share, the better we can create together.")}</p>
            <button type="button" onClick={() => setContact(true)}>{t("Me conte sua ideia", "Share your idea")} <span aria-hidden="true">↗</span></button>
          </div>
        </section>

        <footer id="contact" className="editorial-kit__contact" data-reveal>
          <p className="editorial-kit__kicker">06 / {t("Contato", "Contact")}</p>
          <div className="editorial-kit__contact-inner">
            <div>
              <h2>{t("de uma ideia", "from an idea")} <em>{t("a uma história.", "to a story.")}</em></h2>
              <a className="editorial-kit__email" href="mailto:literajules@gmail.com">literajules@gmail.com</a>
            </div>
            <button type="button" onClick={() => setContact(true)}>{t("Enviar uma proposta", "Send an inquiry")} <span aria-hidden="true">↗</span></button>
          </div>
        </footer>
        <div className="editorial-kit__footnote">
          <a href="#kit-start">{t("Voltar ao topo", "Back to top")} ↑</a>
          <button type="button" onClick={onRoom}>{t("The Cozy Room · experiência interativa", "The Cozy Room · interactive experience")} ↗</button>
        </div>
        <p className="editorial-kit__location-note">Currently based in São Paulo, Brazil, working with brands worldwide.</p>
      </main>

      {selected && (
        <SceneModal onClosed={() => setSelected(null)} dialogClassName="editorial-kit-case" aria-labelledby="editorial-kit-case-title">
          <h2 id="editorial-kit-case-title">{selected.brand}</h2>
          {selected.title && <p>{selected.title}</p>}
          {selected.format && <p>{selected.format}</p>}
          <div className="editorial-kit-case__videos">
            {deliveries.map((delivery) => <video key={delivery.videoUrl} src={delivery.videoUrl}
              aria-label={delivery.title} controls playsInline preload="metadata"
              onPlay={(event) => { const player = event.currentTarget; player.parentElement?.querySelectorAll("video").forEach((other) => { if (other !== player) other.pause(); }); }} />)}
          </div>
          {selected.insightStats?.length ? <dl className="editorial-kit-case__stats">{selected.insightStats.map((stat) => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl> : null}
          {selected.insightImages?.map((item) => (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img key={item.src} src={item.src} alt={item.alt} loading="lazy" className="editorial-kit-case__insight" />
          ))}
        </SceneModal>
      )}
      {contact && <FichaModal onClosed={() => setContact(false)} />}
    </div>
  );
}
