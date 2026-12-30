"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/Language";
import { statsFields, audienceFields } from "@/components/mediaKitData";
import { visibleProjects, type ProjectCase } from "@/components/CozyCorner/DesktopPOV/projects";
import { OFFERS, type OfferType } from "@/components/QuickNav/QuickNav";
import FichaModal from "@/components/Quarto/FichaModal";
import SceneModal from "@/components/SceneModal/SceneModal";
import "./QuickAccess.css";

function CampaignCard({ project, index, onSelect, t }: {
  project: ProjectCase;
  index: number;
  onSelect: () => void;
  t: (pt: string, en: string) => string;
}) {
  const player = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const source = project.deliveries?.[0]?.videoUrl ?? project.videoUrl;
  const poster = project.deliveries?.[0]?.posterUrl;
  const start = () => {
    if (!source || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const video = player.current;
    if (!video) return;
    void video.play().catch(() => setPlaying(false));
  };
  const stop = () => {
    const video = player.current;
    if (video) { video.pause(); try { video.currentTime = 0; } catch {} }
    setPlaying(false);
  };
  return <button type="button" className={"editorial-kit__project editorial-kit__project--" + (index % 6)}
    onClick={onSelect}
    onMouseEnter={start}
    onMouseLeave={stop}
    onFocus={start}
    onBlur={stop}
    aria-label={t("Explorar campanha de ", "Explore campaign by ") + project.brand}>
    <span className={"editorial-kit__project-cover" + (!poster ? " editorial-kit__project-cover--logo" : "")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster ?? project.imageUrl} alt="" loading="lazy" />
      {source && <video ref={player} src={source} muted loop playsInline preload="none" poster={poster}
        className={playing ? "is-playing" : ""} aria-hidden="true" tabIndex={-1}
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />}
      <span className="editorial-kit__project-index" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
      <span className="editorial-kit__project-action" aria-hidden="true">↗</span>
    </span>
    <span className="editorial-kit__project-label"><strong>{project.brand}</strong><span>{project.format ?? t("Campanha criativa", "Creative campaign")}</span></span>
  </button>;
}

const projects = visibleProjects.filter((project) => project.brand);
const navigation = [
  ["metrics", "Métricas", "Metrics"],
  ["audience", "Audiência", "Audience"],
  ["portfolio", "Portfólio", "Portfolio"],
  ["brands", "Marcas", "Brands"],
  ["formats", "Entregas", "Formats"],
  ["contact", "Contato", "Contact"],
];

export default function QuickAccess({ onRoom }: { onRoom: () => void }) {
  const { t, language, setLanguage } = useLanguage();
  const [selected, setSelected] = useState<ProjectCase | null>(null);
  const [offerType, setOfferType] = useState<OfferType>("influ");
  const [contact, setContact] = useState(false);
  const [showAll, setShowAll] = useState(false);
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".editorial-kit [data-reveal]"));
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
      }
    }, { threshold: 0.10, rootMargin: "0px 0px -25px 0px" });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [showAll, offerType]);
  const metrics = statsFields(t);
  const audience = audienceFields(t);
  const deliveries = selected?.deliveries ?? (selected?.videoUrl
    ? [{ title: selected.brand ?? "Video", videoUrl: selected.videoUrl, posterUrl: undefined }] : []);

  return (
    <div className="editorial-kit" id="kit-start">
      <header className="editorial-kit__header">
        <a className="editorial-kit__name" href="#kit-start">litera<span>jules</span>.</a>
        <nav aria-label={t("Seções do mídia kit", "Media kit sections")}>
          {navigation.map(([id, pt, en]) => <a key={id} href={"#" + id}>{t(pt, en)}</a>)}
        </nav>
        <div className="editorial-kit__utilities">
          <div className="editorial-kit__languages" role="group" aria-label={t("Idioma", "Language")}>
            <button type="button" lang="pt-BR" aria-pressed={language === "pt"} onClick={() => setLanguage("pt")}>PT</button>
            <button type="button" lang="en" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button>
          </div>
          <button type="button" className="editorial-kit__room-link" onClick={onRoom}>{t("Explorar o quarto", "Explore the room")} <span aria-hidden="true">↗</span></button>
        </div>
      </header>

      <div className="editorial-kit__main">
        <section className="editorial-kit__hero" aria-labelledby="kit-title">
          <span className="editorial-kit__hero-stamp" aria-hidden="true">EST. 2026 • A CREATIVE DIARY •</span>
          <span className="editorial-kit__hero-asterisk" aria-hidden="true">✳</span>
          <div className="editorial-kit__intro">
            <p className="editorial-kit__eyebrow">JÚLIA GUYER · CREATIVE JOURNAL · VOL. 01</p>
            <h1 id="kit-title"><span>the art of</span><em>everyday living.</em></h1>
            <div className="editorial-kit__handwriting" aria-hidden="true">an archive of ideas, images &amp; little joys</div>
            <p className="editorial-kit__intro-text">{t("Uma coleção de ideias, campanhas e histórias sobre encontrar beleza nos detalhes do cotidiano.", "A collection of ideas, campaigns and stories about finding beauty in everyday details.")}</p>
            <div className="editorial-kit__hero-actions">
              <button type="button" onClick={() => setContact(true)}>{t("Entre em contato", "Get in touch")} <span aria-hidden="true">↗</span></button>
              <a href="#portfolio">{t("Ver trabalhos", "View work")} <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <figure className="editorial-kit__portrait">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/desktop/about/about-selfie.webp" alt="Júlia Guyer" fetchPriority="high" />
            <figcaption>hello, i'm jules ♡</figcaption>
          </figure>
          <span className="editorial-kit__hero-doodle" aria-hidden="true">✧</span>
        </section>

        <div className="editorial-kit__chapter-band" aria-hidden="true">
          <span>beauty in the everyday</span><b>✳</b><span>creativity in the details</span><b>✳</b><span>beauty in the everyday</span>
        </div>
        <section id="metrics" className="editorial-kit__section editorial-kit__section--metrics" data-reveal>
          <div className="editorial-kit__section-head">
            <h2>{t("a história em", "the story in")} <em>{t("números.", "numbers.")}</em></h2>
            <a href="https://www.instagram.com/literajules/" target="_blank" rel="noreferrer">@literajules ↗</a>
          </div>
          <dl className="editorial-kit__metrics">
            {metrics.map((field) => <div key={field.label}>
              <dt>{field.label}</dt><dd>{field.value}</dd>{field.description && <small>{field.description}</small>}
            </div>)}
          </dl>
        </section>

        <section id="audience" className="editorial-kit__section editorial-kit__audience" data-reveal>
          <div className="editorial-kit__section-head"><h2>{t("quem está", "who's")} <em>{t("por aqui.", "here.")}</em></h2><span className="editorial-kit__section-note">{t("pessoas, histórias & conexões", "people, stories & connections")}</span></div>
          <div className="editorial-kit__audience-grid">
            {audience.map((field, i) => <div key={field.label} className="editorial-kit__audience-item">
              <span>{field.label}</span><strong>{field.value}</strong>
              <div className="editorial-kit__bar" aria-hidden="true"><i style={{ width: [97.2, 73.6, 42, 95.6][i] + "%" }} /></div>
              {field.description && <small>{field.description}</small>}
            </div>)}
          </div>
        </section>

        <section id="portfolio" className="editorial-kit__section editorial-kit__section--portfolio" data-reveal>
          <div className="editorial-kit__portfolio-ornament" aria-hidden="true">✳</div>
          <div className="editorial-kit__portfolio-heading">
            <div className="editorial-kit__section-head">
              <p className="editorial-kit__eyebrow">CHAPTER 02 / CREATIVE ARCHIVE</p>
              <span>01—{String(projects.length).padStart(2,"0")} · BRAND STORIES</span>
            </div>
            <h2><span>the</span> <em>jules edit.</em></h2>
            <p>{t("Um arquivo de campanhas, ideias que ganharam vida e encontros criativos.", "An archive of campaigns, ideas brought to life and creative collaborations.")}</p>
          </div>
          <div className="editorial-kit__work-grid">
            {(showAll ? projects : projects.slice(0, 6)).map((project, index) => (
              <CampaignCard key={project.id} project={project} index={index} t={t} onSelect={() => setSelected(project)} />
            ))}
          </div>
          {projects.length > 6 && <button type="button" className="editorial-kit__more" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? t("Mostrar menos", "Show less") : t("Ver todas as campanhas", "View all campaigns")} <span aria-hidden="true">{showAll ? "−" : "+"}</span>
          </button>}
        </section>

        <section id="brands" className="editorial-kit__section editorial-kit__section--brands" data-reveal>
          <div className="editorial-kit__section-head"><h2>{t("algumas histórias", "some stories")} <em>{t("compartilhadas.", "shared.")}</em></h2></div>
          <div className="editorial-kit__brands">
            {projects.map((project) => <button type="button" className="editorial-kit__brand" key={project.id} aria-label={t("Ver campanha: ", "View campaign: ") + project.brand} onClick={() => setSelected(project)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={project.imageUrl} alt={project.brand} loading="lazy" />
            </button>)}
          </div>
        </section>

        <section id="formats" className="editorial-kit__section editorial-kit__packages" data-reveal>
          <div className="editorial-kit__section-head">
            <h2>{t("vamos criar", "let's make")} <em>{t("juntos.", "something.")}</em></h2>
            <div className="editorial-kit__tabs" role="group" aria-label={t("Tipo de colaboração", "Collaboration type")}>
              <button type="button" aria-pressed={offerType === "influ"} onClick={() => setOfferType("influ")}>Influ</button>
              <button type="button" aria-pressed={offerType === "ugc"} onClick={() => setOfferType("ugc")}>UGC</button>
            </div>
          </div>
          <p className="editorial-kit__package-desc">{offerType === "influ" ? t("Conteúdos publicados nos meus canais.", "Content published on my channels.") : t("Conteúdos produzidos para os canais da sua marca.", "Content created for your brand’s channels.")}</p>
          <div className="editorial-kit__packages-grid">
            {OFFERS[offerType].map((offer, index) => <article key={offer.name} className={"editorial-kit__package editorial-kit__package--" + index}>
              <p>{offer.name}</p>
              <h3>{t(offer.pt, offer.en)}</h3>
              <ul>{offer.items.map(([pt, en]) => <li key={pt}>{t(pt, en)}</li>)}</ul>
              <button type="button" onClick={() => setContact(true)}>{t("Solicitar proposta", "Request a proposal")} ↗</button>
            </article>)}
          </div>
          <p className="editorial-kit__scope">{t("Escopo, quantidades, prazos e direitos de uso definidos em proposta.", "Scope, quantities, timelines and usage rights are agreed in the proposal.")}</p>
        </section>

        <footer id="contact" className="editorial-kit__contact" data-reveal>
          <span className="editorial-kit__contact-ornament" aria-hidden="true">✳</span>
          <div>
            <p className="editorial-kit__eyebrow">{t("CONTATO", "CONTACT")}</p>
            <h2>{t("de uma ideia", "from an idea")} <em>{t("a uma história.", "to a story.")}</em></h2>
            <a href="mailto:literajules@gmail.com">literajules@gmail.com</a>
          </div>
          <button type="button" onClick={() => setContact(true)}>{t("Enviar proposta", "Send an inquiry")} ↗</button>
        </footer>
        <div className="editorial-kit__footnote"><a href="#kit-start">{t("Voltar ao topo", "Back to top")} ↑</a><button type="button" onClick={onRoom}>{t("The Cozy Room · experiência interativa", "The Cozy Room · interactive experience")} ↗</button></div>
      </div>

      {selected && (
        <SceneModal onClosed={() => setSelected(null)} dialogClassName="editorial-kit-case" aria-labelledby="editorial-kit-case-title">
          <h2 id="editorial-kit-case-title">{selected.brand}</h2>
          {selected.title && <p>{selected.title}</p>}
          {selected.format && <p>{selected.format}</p>}
          <div className="editorial-kit-case__videos">
            {deliveries.map((delivery) => <video key={delivery.videoUrl} src={delivery.videoUrl} poster={delivery.posterUrl} aria-label={delivery.title} controls playsInline preload="metadata"
              onPlay={(event) => { const player = event.currentTarget; player.parentElement?.querySelectorAll("video").forEach((other) => { if (other !== player) other.pause(); }); }} />)}
          </div>
          {selected.insightStats?.length ? <dl className="editorial-kit-case__stats">{selected.insightStats.map((stat) => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl> : null}
          {selected.insightImages?.map((item) => (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img key={item.src} src={item.src} alt={item.alt} loading="lazy" className="editorial-kit-case__insight"/>
          ))}
        </SceneModal>
      )}
      {contact && <FichaModal onClosed={() => setContact(false)} />}
    </div>
  );
}
