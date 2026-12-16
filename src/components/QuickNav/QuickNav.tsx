"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/Language";
import SceneModal from "@/components/SceneModal/SceneModal";
import { visibleProjects, type ProjectCase } from "@/components/CozyCorner/DesktopPOV/projects";
import "./QuickNav.css";

export type NavTarget =
  | { scene: "cozy-corner"; openFolder: "work" | "projects" }
  | { scene: "quarto"; note: "mural" | "relogio" }
  | { scene: "quarto"; contact: true };

type Props = { onNavigate: (target: NavTarget) => void };
type Panel = "brands" | "formats";
type IconId = "stats" | "audience" | "portfolio" | "brands" | "formats" | "contact";
type NavItem = { id: IconId; pt: string; en: string; hintPt: string; hintEn: string } &
  ({ target: NavTarget } | { panel: Panel });

const NAV_ITEMS: NavItem[] = [
  { id: "stats", pt: "Métricas", en: "Stats", hintPt: "Números e alcance", hintEn: "Metrics and reach", target: { scene: "quarto", note: "relogio" } },
  { id: "audience", pt: "Audiência", en: "Audience", hintPt: "Conheça minha comunidade", hintEn: "Meet my audience", target: { scene: "quarto", note: "mural" } },
  { id: "portfolio", pt: "Portfólio", en: "Portfolio", hintPt: "Campanhas e trabalhos realizados", hintEn: "Campaigns and brand work", target: { scene: "cozy-corner", openFolder: "projects" } },
  { id: "brands", pt: "Marcas", en: "Brands", hintPt: "Marcas com quem já trabalhei", hintEn: "Brands I have worked with", panel: "brands" },
  { id: "formats", pt: "Entregas", en: "Formats", hintPt: "Formatos de colaboração", hintEn: "Collaboration formats", panel: "formats" },
  { id: "contact", pt: "Contato", en: "Contact", hintPt: "Vamos criar juntos?", hintEn: "Let's create together?", target: { scene: "quarto", contact: true } },
];

type OfferType = "influ" | "ugc";
type Offer = { name: string; pt: string; en: string; items: [string, string][] };
const OFFERS: Record<OfferType, Offer[]> = {
  influ: [
    { name: "Signature", pt: "Ação pontual", en: "One-off campaign", items: [
      ["Reels ou TikTok", "Reels or TikTok"],
      ["Stories ou carrossel", "Stories or carousel"],
      ["Conceito criativo e produção", "Creative concept and production"],
      ["Publicação no meu perfil", "Published on my profile"],
    ] },
    { name: "Campaign", pt: "Presença multiplataforma", en: "Multi-platform presence", items: [
      ["Reels, Stories e TikTok", "Reels, Stories and TikTok"],
      ["Carrosséis e YouTube sob consulta", "Carousels and YouTube on request"],
      ["Narrativa integrada à campanha", "Integrated campaign storytelling"],
      ["Cronograma de publicações", "Publication schedule"],
    ] },
    { name: "Together", pt: "Parcerias de longo prazo", en: "Long-term partnerships", items: [
      ["Embaixadoria de marca", "Brand ambassadorship"],
      ["Conteúdos recorrentes", "Recurring content"],
      ["Eventos, viagens e ativações", "Events, travel and activations"],
      ["Escopo personalizado", "Custom scope"],
    ] },
  ],
  ugc: [
    { name: "Essential", pt: "Conteúdo avulso", en: "Individual content", items: [
      ["Vídeo vertical UGC", "Vertical UGC video"],
      ["Unboxing, review ou demonstração", "Unboxing, review or demonstration"],
      ["Roteiro, gravação e edição", "Script, filming and editing"],
      ["Entrega para canais da marca", "Delivery for brand channels"],
    ] },
    { name: "Creative Pack", pt: "Pacote de conteúdos", en: "Content bundle", items: [
      ["Múltiplos vídeos UGC", "Multiple UGC videos"],
      ["Variações de hooks e CTAs", "Hook and CTA variations"],
      ["Lifestyle, rotina e storytelling", "Lifestyle, routine and storytelling"],
      ["Fotos ou B-roll, sob consulta", "Photos or B-roll on request"],
    ] },
    { name: "Studio", pt: "Produção recorrente", en: "Ongoing production", items: [
      ["Conteúdos para campanhas", "Campaign content"],
      ["Criativos para mídia paga", "Paid-media creatives"],
      ["Variações de formato e conceito", "Format and concept variations"],
      ["Escopo e frequência personalizados", "Custom scope and frequency"],
    ] },
  ],
};

function AppGlyph({ id }: { id: IconId }) {
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" fill="none" aria-hidden="true">
      {id === "stats" && <>
        <rect x="8" y="8" width="32" height="32" rx="7" fill="#fff" opacity=".94"/>
        <path d="M14 32h20" stroke="#a99a81" strokeWidth="1.6" strokeLinecap="round"/>
        <rect x="15" y="23" width="4.5" height="8" rx="1.5" fill="#c69b68"/>
        <rect x="22" y="17" width="4.5" height="14" rx="1.5" fill="#a66a4c"/>
        <rect x="29" y="12" width="4.5" height="19" rx="1.5" fill="#733b32"/>
      </>}
      {id === "audience" && <>
        <circle cx="24" cy="17" r="6.5" fill="#fff" opacity=".97"/>
        <circle cx="12" cy="20" r="4.5" fill="#fff" opacity=".67"/>
        <circle cx="36" cy="20" r="4.5" fill="#fff" opacity=".67"/>
        <path d="M7 34c0-6 3-9 8-9m26 9c0-6-3-9-8-9" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" opacity=".67"/>
        <path d="M15 35v-2a9 9 0 0 1 18 0v2" stroke="#fff" strokeWidth="6" strokeLinecap="round"/>
      </>}
      {id === "portfolio" && <>
        <path d="M8 15a4 4 0 0 1 4-4h9l4 4h11a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4Z" fill="#ffdfda"/>
        <rect x="8" y="19" width="32" height="20" rx="4" fill="#fff2eb"/>
        <rect x="18" y="23" width="12" height="11" rx="2" fill="#b86c78"/>
        <path d="m23 26 4 2.5-4 2.5Z" fill="#fff"/>
      </>}
      {id === "brands" && <>
        <rect x="9" y="10" width="13" height="13" rx="3.5" fill="#fff" opacity=".96"/>
        <rect x="26" y="10" width="13" height="13" rx="3.5" fill="#fff" opacity=".72"/>
        <rect x="9" y="27" width="13" height="13" rx="3.5" fill="#fff" opacity=".72"/>
        <rect x="26" y="27" width="13" height="13" rx="3.5" fill="#fff" opacity=".96"/>
        <path d="m29 33 3.5 3.5 4.5-5" stroke="#82776b" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
      </>}
      {id === "formats" && <>
        <rect x="10" y="7" width="28" height="34" rx="5" fill="#fff9ec"/>
        <path d="M10 14h28" stroke="#d4a85e" strokeWidth="5"/>
        <path d="m16 23 2 2 4-5m-6 10 2 2 4-5" stroke="#936a46" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M25 23h7m-7 7h7" stroke="#c3a482" strokeWidth="1.6" strokeLinecap="round"/>
      </>}
      {id === "contact" && <>
        <rect x="8" y="13" width="32" height="23" rx="5" fill="#fff7ec"/>
        <path d="m9 16 15 12 15-12M9 34l11-10m19 10L28 24" stroke="#a04b52" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M24 28c-6-4-5-8-2-8 1.1 0 1.8.7 2 1.4.2-.7.9-1.4 2-1.4 3 0 4 4-2 8Z" fill="#a04b52"/>
      </>}
    </svg>
  );
}

export default function QuickNav({ onNavigate }: Props) {
  const { language, setLanguage, t } = useLanguage();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [selected, setSelected] = useState<ProjectCase | null>(null);
  const brandTrack = useRef<HTMLDivElement>(null);
  const [offerType, setOfferType] = useState<OfferType>("influ");

  useEffect(() => {
    if (panel !== "brands" || selected) return;
    const track = brandTrack.current;
    const host = track?.closest(".quick-nav-panel--finder");
    if (!track || !host) return;
    const wheel = (event: Event) => {
      const e = event as WheelEvent;
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      if (track.scrollWidth <= track.clientWidth) return;
      e.preventDefault();
      const multiplier = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? track.clientWidth : 1;
      track.scrollLeft += e.deltaY * multiplier;
    };
    host.addEventListener("wheel", wheel, { passive: false });
    return () => host.removeEventListener("wheel", wheel);
  }, [panel, selected]);

  const scrollBrands = (direction: -1 | 1) => {
    const track = brandTrack.current;
    if (track) track.scrollBy({ left: direction * Math.max(120, track.clientWidth * 0.8), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  const closePanel = () => {
    setPanel(null);
    setSelected(null);
  };
  const navigate = (target: NavTarget) => {
    closePanel();
    requestAnimationFrame(() => onNavigate(target));
  };

  const brands = visibleProjects.filter((project) => Boolean(project.brand));
  const deliveries = selected?.deliveries ?? (selected?.videoUrl
    ? [{ title: selected.brand ?? "Video", videoUrl: selected.videoUrl, posterUrl: undefined }]
    : []);

  return (
    <>
      <div className="quick-nav-controls">
        <nav className="quick-nav" aria-label={t("Mídia kit — acesso rápido para marcas", "Media kit — quick access for brands")}>
          <span className="quick-nav__caption">{t("Mídia kit · acesso rápido", "Media kit · quick access")}</span>
          <ul className="quick-nav__list">
            {NAV_ITEMS.map((item) => (
              <li key={item.id} className={item.id === "contact" ? "quick-nav__item quick-nav__item--contact" : "quick-nav__item"}>
                <button
                  type="button"
                  className={`quick-nav__link quick-nav__link--${item.id}`}
                  aria-label={`${t(item.pt, item.en)}: ${t(item.hintPt, item.hintEn)}`}
                  onClick={() => {
                    if ("panel" in item) { setSelected(null); setOfferType("influ"); setPanel(item.panel); }
                    else onNavigate(item.target);
                  }}
                >
                  <span className="quick-nav__tooltip" aria-hidden="true">{t(item.hintPt, item.hintEn)}</span>
                  <span className="quick-nav__tile"><AppGlyph id={item.id} /></span>
                  <span className="quick-nav__label">{t(item.pt, item.en)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="language-toggle" role="group" aria-label={t("Idioma", "Language")}>
          <button type="button" lang="pt-BR" aria-label="Português" aria-pressed={language === "pt"} onClick={() => setLanguage("pt")}>PT</button>
          <button type="button" lang="en" aria-label="English" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>ENG</button>
        </div>
      </div>

      {panel && (
        <SceneModal onClosed={closePanel} dialogClassName={panel === "brands" ? "quick-nav-panel quick-nav-panel--finder" : "quick-nav-panel quick-nav-panel--editorial"} aria-labelledby="quick-nav-panel-title">
          {panel === "brands" && (
            <header className="brand-finder__titlebar">
              <span className="brand-finder__window-dots" aria-hidden="true"><i /><i /></span>
              <h2 id="quick-nav-panel-title">{t("Marcas parceiras", "Brand collaborations")}</h2>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" className="brand-finder__view-icon">
                <rect x="2.5" y="4" width="6" height="12" rx="1.4"/><rect x="11.5" y="4" width="6" height="12" rx="1.4"/>
              </svg>
            </header>
          )}
          <div className="quick-nav-panel__body">
            {panel === "brands" ? (
              selected ? (
                <>
                  <button className="quick-nav-panel__back" type="button" onClick={() => setSelected(null)}>{t("‹ Todas as marcas", "‹ All brands")}</button>
                  <h3>{selected.brand}</h3>
                  {selected.format && <p>{selected.format}</p>}
                  <div className="quick-nav-panel__videos">
                    {deliveries.map((delivery) => (
                      <video key={delivery.videoUrl} src={delivery.videoUrl} poster={delivery.posterUrl}
                        aria-label={delivery.title} controls playsInline preload="metadata"
                        style={{ aspectRatio: selected.videoAspect ? `${selected.videoAspect.w} / ${selected.videoAspect.h}` : "9 / 16" }}
                        onPlay={(event) => { const player = event.currentTarget; player.parentElement?.querySelectorAll("video").forEach((other) => { if (other !== player) other.pause(); }); }} />
                    ))}
                  </div>
                  {selected.insightStats?.length ? <dl className="quick-nav-panel__insights">{selected.insightStats.map((stat) => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl> : null}
                </>
              ) : (
                <>
                  <div className="brand-finder__toolbar">
                    <div className="brand-finder__arrows">
                      <button type="button" aria-label={t("Marcas anteriores", "Previous brands")} onClick={() => scrollBrands(-1)}>
                        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 5-5 5 5 5" /></svg>
                      </button>
                      <button type="button" aria-label={t("Próximas marcas", "Next brands")} onClick={() => scrollBrands(1)}>
                        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5" /></svg>
                      </button>
                    </div>
                  </div>
                  <div ref={brandTrack} className="quick-nav-panel__brands" role="region" tabIndex={0} aria-label={t("Galeria horizontal de marcas parceiras", "Horizontal brand gallery")}
                    onKeyDown={(event) => {
                      if (event.target !== event.currentTarget) return;
                      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                        event.preventDefault();
                        scrollBrands(event.key === "ArrowLeft" ? -1 : 1);
                      }
                    }}>
                    {brands.map((brand) => (
                      <button key={brand.id} type="button" className="quick-nav-panel__brand" onClick={() => setSelected(brand)}
                        aria-label={t("Ver campanha: ", "View campaign: ") + brand.brand}>
                        <span className="quick-nav-panel__logo">
                          {brand.imageUrl ? <img src={brand.imageUrl} alt="" loading="lazy" draggable={false} /> : brand.brand?.slice(0, 1)}
                        </span>
                        <span>{brand.brand}</span>
                      </button>
                    ))}
                  </div>
                </>
              )
            ) : (
              <>
                <header className="offer-header">
                  <span className="offer-kicker">LITERAJULES · MEDIA KIT</span>
                  <h2 id="quick-nav-panel-title">{t("meus", "my")} <em>{t("pacotes", "packages")}</em></h2>
                  <div className="offer-switch" role="group" aria-label={t("Tipo de colaboração", "Collaboration type")}>
                    <button type="button" aria-pressed={offerType === "influ"} onClick={() => setOfferType("influ")}>Influ</button>
                    <button type="button" aria-pressed={offerType === "ugc"} onClick={() => setOfferType("ugc")}>UGC</button>
                  </div>
                  <p>{offerType === "influ" ? t("Conteúdos publicados nos meus canais.", "Content published on my own channels.") : t("Conteúdos produzidos para os canais da sua marca.", "Content created for your brand’s channels.")}</p>
                </header>
                <div className="offer-grid" key={offerType}>
                  {OFFERS[offerType].map((offer, i) => (
                    <article className={"offer-card offer-card--" + i} key={offer.name}>
                      <div className="offer-dots" aria-hidden="true"><i/><i/><i/></div>
                      <span className="offer-name">{offer.name}</span>
                      <h3>{t(offer.pt, offer.en)}</h3>
                      <ul>{offer.items.map(([pt, en]) => <li key={pt}>{t(pt, en)}</li>)}</ul>
                      <button type="button" onClick={() => navigate({ scene: "quarto", contact: true })}>{t("Solicitar proposta", "Request a proposal")} <span aria-hidden="true">↗</span></button>
                    </article>
                  ))}
                </div>
                <p className="offer-note">{t("Formatos combináveis. Escopo, quantidades, prazos e direitos de uso definidos em proposta.", "Mix and match formats. Scope, quantities, timelines and usage rights are agreed in the proposal.")}</p>
              </>
            )}
          </div>
        </SceneModal>
      )}
    </>
  );
}
