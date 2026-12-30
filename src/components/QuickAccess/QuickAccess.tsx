"use client";

import { useState } from "react";
import { useLanguage } from "@/components/Language";
import { statsFields, audienceFields } from "@/components/mediaKitData";
import { visibleProjects, type ProjectCase } from "@/components/CozyCorner/DesktopPOV/projects";
import { OFFERS, type OfferType } from "@/components/QuickNav/QuickNav";
import FichaModal from "@/components/Quarto/FichaModal";
import SceneModal from "@/components/SceneModal/SceneModal";
import "./QuickAccess.css";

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
  const metrics = statsFields(t);
  const audience = audienceFields(t);
  const deliveries = selected?.deliveries ?? (selected?.videoUrl
    ? [{ title: selected.brand ?? "Video", videoUrl: selected.videoUrl, posterUrl: undefined }] : []);

  return (
    <div className="editorial-kit" id="kit-start">
      <header className="editorial-kit__header">
        <a className="editorial-kit__name" href="#kit-start">literajules<span>.</span></a>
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
          <div className="editorial-kit__intro">
            <p className="editorial-kit__eyebrow">JÚLIA GUYER · @LITERAJULES</p>
            <h1 id="kit-title">Media kit <em>&amp; portfolio</em></h1>
            <p className="editorial-kit__intro-text">{t("Criação de conteúdo, lifestyle e narrativas que transformam o cotidiano em algo especial.", "Content creation, lifestyle and stories that make everyday moments feel special.")}</p>
            <div className="editorial-kit__hero-actions">
              <button type="button" onClick={() => setContact(true)}>{t("Entre em contato", "Get in touch")} <span aria-hidden="true">↗</span></button>
              <a href="#portfolio">{t("Ver trabalhos", "View work")} <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <figure className="editorial-kit__portrait">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/desktop/about/about-selfie.webp" alt="Júlia Guyer" fetchPriority="high" />
          </figure>
        </section>

        <section id="metrics" className="editorial-kit__section">
          <div className="editorial-kit__section-head">
            <h2>{t("Em números", "In numbers")}</h2>
            <a href="https://www.instagram.com/literajules/" target="_blank" rel="noreferrer">@literajules ↗</a>
          </div>
          <dl className="editorial-kit__metrics">
            {metrics.map((field) => <div key={field.label}>
              <dt>{field.label}</dt><dd>{field.value}</dd>{field.description && <small>{field.description}</small>}
            </div>)}
          </dl>
        </section>

        <section id="audience" className="editorial-kit__section editorial-kit__audience">
          <div className="editorial-kit__section-head"><h2>{t("Minha comunidade", "My community")}</h2></div>
          <div className="editorial-kit__audience-grid">
            {audience.map((field, i) => <div key={field.label} className="editorial-kit__audience-item">
              <span>{field.label}</span><strong>{field.value}</strong>
              <div className="editorial-kit__bar" aria-hidden="true"><i style={{ width: [97.2, 73.6, 42, 95.6][i] + "%" }} /></div>
              {field.description && <small>{field.description}</small>}
            </div>)}
          </div>
        </section>

        <section id="portfolio" className="editorial-kit__section">
          <div className="editorial-kit__section-head">
            <h2>{t("Trabalhos selecionados", "Selected work")}</h2>
            <span>{t("Campanhas", "Campaigns")}</span>
          </div>
          <div className="editorial-kit__work-grid">
            {(showAll ? projects : projects.slice(0, 6)).map((project) => {
              const poster = project.deliveries?.[0]?.posterUrl;
              return <button type="button" key={project.id} className="editorial-kit__project" onClick={() => setSelected(project)} aria-label={t("Ver campanha de ", "View campaign by ") + project.brand}>
                <span className={"editorial-kit__project-cover" + (!poster ? " editorial-kit__project-cover--logo" : "")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={poster ?? project.imageUrl} alt="" loading="lazy" />
                  <span className="editorial-kit__play" aria-hidden="true">▶</span>
                </span>
                <span className="editorial-kit__project-label"><strong>{project.brand}</strong><span>{project.format ?? t("Campanha", "Campaign")}</span></span>
              </button>;
            })}
          </div>
          {projects.length > 6 && <button type="button" className="editorial-kit__more" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? t("Mostrar menos", "Show less") : t("Ver todas as campanhas", "View all campaigns")} <span aria-hidden="true">{showAll ? "−" : "+"}</span>
          </button>}
        </section>

        <section id="brands" className="editorial-kit__section">
          <div className="editorial-kit__section-head"><h2>{t("Marcas parceiras", "Brand collaborations")}</h2></div>
          <div className="editorial-kit__brands">
            {projects.map((project) => <button type="button" className="editorial-kit__brand" key={project.id} aria-label={t("Ver campanha: ", "View campaign: ") + project.brand} onClick={() => setSelected(project)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={project.imageUrl} alt={project.brand} loading="lazy" />
            </button>)}
          </div>
        </section>

        <section id="formats" className="editorial-kit__section editorial-kit__packages">
          <div className="editorial-kit__section-head">
            <h2>{t("Formatos de parceria", "Collaboration formats")}</h2>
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

        <footer id="contact" className="editorial-kit__contact">
          <div>
            <p className="editorial-kit__eyebrow">{t("CONTATO", "CONTACT")}</p>
            <h2>{t("Vamos criar juntas?", "Let’s create together?")}</h2>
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
