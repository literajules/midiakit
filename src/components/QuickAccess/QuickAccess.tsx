"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/Language";
import { audienceFields, instagramFormatFields, instagramTotals } from "@/components/mediaKitData";
import { visibleProjects, type ProjectCase } from "@/components/CozyCorner/DesktopPOV/projects";
import { OFFERS, type OfferType } from "@/components/QuickNav/QuickNav";
import FichaModal from "@/components/Quarto/FichaModal";
import SceneModal from "@/components/SceneModal/SceneModal";
import "./QuickAccess.css";

const projects = visibleProjects.filter((project) => Boolean(project.brand));
const navigation = [
  ["portfolio", "Trabalhos", "Work"],
  ["metrics", "Resultados", "Results"],
  ["audience", "Audiência", "Audience"],
  ["brands", "Marcas", "Brands"],
  ["formats", "Entregas", "Services"],
  ["contact", "Contato", "Contact"],
] as const;

const AUDIENCE_PCT = [97.2, 73.6, 42, 95.6];
const CONTENT_IDEAS = [
  { id: "launch", pt: "Lançar um produto", en: "Launch a product",
    descriptionPt: "Unboxing, demonstração e uma narrativa que apresenta o produto no dia a dia.",
    descriptionEn: "Unboxing, product demo and a story that brings the product into everyday life." },
  { id: "routine", pt: "Entrar na rotina", en: "Become part of a routine",
    descriptionPt: "Um ritual real, um vlog ou um momento cozy com integração natural da marca.",
    descriptionEn: "A real ritual, a vlog or a cozy moment with natural brand integration." },
  { id: "creative", pt: "Criar para anúncios", en: "Create ad content",
    descriptionPt: "Vídeos UGC com diferentes aberturas, demonstrações e chamadas para ação.",
    descriptionEn: "UGC videos with different hooks, demonstrations and calls to action." },
  { id: "lasting", pt: "Construir presença", en: "Build a presence",
    descriptionPt: "Uma série de conteúdos conectados para acompanhar a marca ao longo do tempo.",
    descriptionEn: "A connected content series to support the brand over time." },
] as const;

function CampaignCard({ project, onSelect, t }: {
  project: ProjectCase;
  onSelect: () => void;
  t: (pt: string, en: string) => string;
}) {
  const player = useRef<HTMLVideoElement>(null);
  const frame = project.deliveries?.[0]?.videoUrl ?? project.videoUrl;
  const fallback = project.deliveries?.[0]?.posterUrl ?? project.imageUrl;
  const [near, setNear] = useState(false);
  const [firstFrame, setFirstFrame] = useState(false);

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
    try { if (video.readyState >= 2) video.currentTime = 0.04; } catch {}
  };
  const play = () => {
    const video = player.current;
    if (!video || !firstFrame || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    void video.play().catch(() => undefined);
  };

  return (
    <button type="button" data-reveal-item className="editorial-kit__project"
      onClick={onSelect} onMouseEnter={play} onMouseLeave={reset} onFocus={play} onBlur={reset}
      aria-label={t("Ver campanha: ", "View campaign: ") + project.brand}>
      <span className="editorial-kit__project-cover">
        {fallback && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={fallback} alt="" loading="lazy" className="editorial-kit__fallback" />
        )}
        {frame && (
          <video ref={player} src={near ? frame : undefined} preload={near ? "auto" : "none"}
            muted playsInline loop aria-hidden="true" tabIndex={-1}
            className={firstFrame ? "has-first-frame" : ""}
            onLoadedData={(event) => {
              const video = event.currentTarget;
              try {
                if (video.duration > 0.06) video.currentTime = 0.04;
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
        <span>{project.format ?? t("Campanha", "Campaign")} <span aria-hidden="true">·</span> {t("Ver case", "View case")}</span>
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
  const [contact, setContact] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [offerType, setOfferType] = useState<OfferType>("influ");
  const [activeOffer, setActiveOffer] = useState(0);
  const [activeIdea, setActiveIdea] = useState<(typeof CONTENT_IDEAS)[number]["id"]>("launch");
  const [brandPaused, setBrandPaused] = useState(false);
  const idea = CONTENT_IDEAS.find((item) => item.id === activeIdea) ?? CONTENT_IDEAS[0];
  const { followers, views, viewers } = instagramTotals(t);
  const formats = instagramFormatFields(t);
  const maxFormatViews = Math.max(...formats.map((format) => format.views));
  const audience = audienceFields(t);
  const deliveries = selected?.deliveries ?? (selected?.videoUrl
    ? [{ title: selected.brand ?? "Video", videoUrl: selected.videoUrl, posterUrl: undefined }] : []);
  const displayed = showAll ? projects : projects.slice(0, 6);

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
  }, [showAll, offerType]);

  const chooseOfferType = (value: OfferType) => {
    setOfferType(value);
    setActiveOffer(0);
  };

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
            <h1 id="kit-title">the art of <em>everyday living.</em></h1>
            <p className="editorial-kit__intro-text">{t("Conteúdos com personalidade, direção criativa e histórias que aproximam marcas de pessoas.", "Personality-led content, creative direction and stories that bring brands closer to people.")}</p>
            <div className="editorial-kit__hero-actions">
              <a className="editorial-kit__primary-action" href="#portfolio">{t("Explorar trabalhos", "Explore work")} <span aria-hidden="true">↘</span></a>
              <button type="button" onClick={() => setContact(true)}>{t("Vamos conversar", "Let's talk")} ↗</button>
            </div>
            <p className="editorial-kit__hero-caption">São Paulo · {t("disponível para projetos internacionais", "available worldwide")}</p>
          </div>
          <figure className="editorial-kit__portrait">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/editorial/jules-hero-portrait.webp" alt={t("Retrato de Júlia", "Portrait of Júlia")} fetchPriority="high" />
            <figcaption>Júlia Guyer <span>✳</span></figcaption>
          </figure>
          <span className="editorial-kit__hero-line" aria-hidden="true" />
        </section>

        <section id="portfolio" className="editorial-kit__section editorial-kit__portfolio" data-reveal>
          <div className="editorial-kit__section-head">
            <div>
              <p className="editorial-kit__kicker">01 / {t("Trabalhos selecionados", "Selected work")}</p>
              <h2>the <em>jules edit.</em></h2>
            </div>
            <span className="editorial-kit__section-aside">{t("Histórias criadas com marcas", "Stories created with brands")}</span>
          </div>
          <div className="editorial-kit__work-grid">
            {displayed.map((project) => <CampaignCard key={project.id} project={project} t={t} onSelect={() => setSelected(project)} />)}
          </div>
          {projects.length > 6 && (
            <button className="editorial-kit__more" type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
              {showAll ? t("Ver menos projetos", "See fewer projects") : t("Explorar todos os projetos", "Explore all projects")} <span aria-hidden="true">{showAll ? "−" : "+"}</span>
            </button>
          )}
        </section>

        <section id="metrics" className="editorial-kit__section editorial-kit__results" data-reveal>
          <div className="editorial-kit__section-head">
            <div>
              <p className="editorial-kit__kicker">02 / {t("Resultados", "Results")}</p>
              <h2>{t("a história em", "the story in")} <em>{t("números.", "numbers.")}</em></h2>
            </div>
            <a className="editorial-kit__section-aside editorial-kit__inline-link" href="https://www.instagram.com/literajules/" target="_blank" rel="noreferrer">@literajules ↗</a>
          </div>
          <div className="editorial-kit__results-layout">
            <div className="editorial-kit__result-headlines">
              <div className="editorial-kit__hero-stat">
                <strong>{followers.value}</strong>
                <span>{followers.label}</span>
              </div>
              <div className="editorial-kit__hero-stat">
                <strong>{views.value}</strong>
                <span>{views.label}</span>
                <small>{views.description}</small>
              </div>
            </div>
            <div className="editorial-kit__performance">
              <h3>{t("Performance por formato", "Performance by format")}</h3>
              <p>{t("Visualizações por publicação", "Views per post")}</p>
              {formats.map((format) => (
                <div className="editorial-kit__performance-row" key={format.label}>
                  <div><span>{format.label}</span><strong>{format.value}</strong></div>
                  <div className="editorial-kit__performance-track" aria-hidden="true">
                    <i style={{ width: (format.views / maxFormatViews) * 100 + "%" }} />
                  </div>
                  <small>{format.description}</small>
                </div>
              ))}
              <div className="editorial-kit__unique-reach">
                <span>{viewers.label}</span><strong>{viewers.value}</strong>
                <small>{viewers.description}</small>
              </div>
            </div>
          </div>
        </section>

        <section id="audience" className="editorial-kit__section editorial-kit__audience" data-reveal>
          <div className="editorial-kit__section-head">
            <div>
              <p className="editorial-kit__kicker">03 / {t("Comunidade", "Community")}</p>
              <h2>{t("quem está", "who's")} <em>{t("por aqui.", "here.")}</em></h2>
            </div>
            <span className="editorial-kit__section-aside">{t("Retrato da audiência · 2026", "Audience snapshot · 2026")}</span>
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
            <span className="editorial-kit__section-aside">{t("Passe o mouse para pausar · clique para ver o case", "Hover to pause · click to view a case")}</span>
          </div>
          <div className={"editorial-kit__brands-viewport" + (brandPaused ? " is-paused" : "")}
            role="region" aria-label={t("Marcas com quem já trabalhei", "Brands I've worked with")}
            onMouseEnter={() => setBrandPaused(true)} onMouseLeave={() => setBrandPaused(false)}
            onFocusCapture={() => setBrandPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setBrandPaused(false); }}>
            <div className="editorial-kit__brands-track">
              <div className="editorial-kit__brands-group">
                {projects.map((project) => (
                  <button className="editorial-kit__brand" type="button" key={project.id}
                    onClick={() => setSelected(project)} aria-label={t("Ver campanha: ", "View campaign: ") + project.brand}>
                    <BrandLogo project={project} /><span>{project.brand}</span>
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
              <p className="editorial-kit__kicker">05 / {t("Possibilidades de colaboração", "Ways to collaborate")}</p>
              <h2>{t("vamos criar", "let's create")} <em>{t("juntos.", "together.")}</em></h2>
            </div>
            <p className="editorial-kit__formats-intro">{t("Cada marca tem uma história diferente. Vamos encontrar o formato certo para contar a sua.", "Every brand has a different story. Let's find the right way to tell yours.")}</p>
          </div>

          <div className="editorial-kit__formats-layout">
            <div className="editorial-kit__idea-panel">
              <p className="editorial-kit__small-title">{t("O que sua marca quer fazer?", "What does your brand need?")}</p>
              <div className="editorial-kit__idea-chips" role="group" aria-label={t("Escolha uma ideia de campanha", "Choose a campaign idea")}>
                {CONTENT_IDEAS.map((item) => <button type="button" key={item.id} aria-pressed={activeIdea === item.id}
                  onClick={() => setActiveIdea(item.id)}>{t(item.pt, item.en)} <span aria-hidden="true">↗</span></button>)}
              </div>
              <div className="editorial-kit__idea-display" key={activeIdea} aria-live="polite">
                <span aria-hidden="true">✳</span>
                <h3>{t(idea.pt, idea.en)}</h3>
                <p>{t(idea.descriptionPt, idea.descriptionEn)}</p>
              </div>
              <button className="editorial-kit__text-action" type="button" onClick={() => setContact(true)}>{t("Conversar sobre essa ideia", "Talk about this idea")} <span aria-hidden="true">↗</span></button>
            </div>

            <div className="editorial-kit__offers-panel">
              <div className="editorial-kit__offers-head">
                <p className="editorial-kit__small-title">{t("Como podemos trabalhar", "How we can work together")}</p>
                <div className="editorial-kit__tabs" role="group" aria-label={t("Tipo de colaboração", "Collaboration type")}>
                  <button type="button" aria-pressed={offerType === "influ"} onClick={() => chooseOfferType("influ")}>Influencer</button>
                  <button type="button" aria-pressed={offerType === "ugc"} onClick={() => chooseOfferType("ugc")}>UGC</button>
                </div>
              </div>
              <p className="editorial-kit__offer-description">{offerType === "influ"
                ? t("Histórias publicadas nos meus canais.", "Stories published on my channels.")
                : t("Conteúdos feitos para os canais da sua marca.", "Content made for your brand's channels.")}</p>
              <div className="editorial-kit__offer-list">
                {OFFERS[offerType].map((offer, index) => <div className="editorial-kit__offer" key={offer.name}>
                  <button type="button" aria-expanded={activeOffer === index} aria-controls={"editorial-offer-" + offerType + "-" + index}
                    onClick={() => setActiveOffer(activeOffer === index ? -1 : index)}>
                    <span className="editorial-kit__offer-num">0{index + 1}</span>
                    <span><small>{offer.name}</small><strong>{t(offer.pt, offer.en)}</strong></span>
                    <span className="editorial-kit__offer-icon" aria-hidden="true">{activeOffer === index ? "−" : "+"}</span>
                  </button>
                  <div id={"editorial-offer-" + offerType + "-" + index} className="editorial-kit__offer-detail" hidden={activeOffer !== index}>
                    <ul>{offer.items.map(([pt, en]) => <li key={pt}>{t(pt, en)}</li>)}</ul>
                    <button type="button" onClick={() => setContact(true)}>{t("Solicitar proposta", "Request a proposal")} ↗</button>
                  </div>
                </div>)}
              </div>
              <p className="editorial-kit__offer-note">{t("Formatos combináveis. Quantidades e direitos de uso definidos em proposta.", "Formats can be combined. Quantities and usage rights are agreed in the proposal.")}</p>
            </div>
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
