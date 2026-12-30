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

type Props = { onNavigate: (target: NavTarget) => void; onQuickAccess: () => void };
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

export type OfferType = "influ" | "ugc";
type Offer = { name: string; pt: string; en: string; items: [string, string][] };
export const OFFERS: Record<OfferType, Offer[]> = {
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
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {id === "stats" && <>
        <path d="M6 5.5v21h21"/>
        <path d="M10 21l5-6 5 2.5 6-9"/>
        <circle cx="10" cy="21" r="1.15" fill="currentColor" stroke="none"/>
        <circle cx="15" cy="15" r="1.15" fill="currentColor" stroke="none"/>
        <circle cx="20" cy="17.5" r="1.15" fill="currentColor" stroke="none"/>
        <circle cx="26" cy="8.5" r="1.15" fill="currentColor" stroke="none"/>
      </>}
      {id === "audience" && <>
        <circle cx="13" cy="11" r="4"/>
        <path d="M4.5 25v-2a8.5 8.5 0 0 1 17 0v2Z"/>
        <path d="M20 7.5a3.8 3.8 0 0 1 0 7.5m3.5 3c2.7 1 4 3 4 6v1H25"/>
      </>}
      {id === "portfolio" && <>
        <rect x="5" y="7" width="22" height="18" rx="2"/>
        <path d="M5 12h22M5 20h22M10 7v5m6-5v5m6-5v5M10 20v5m6-5v5m6-5v5"/>
        <path d="m14 14 5 2-5 2Z" fill="currentColor" stroke="none"/>
      </>}
      {id === "brands" && <>
        <path d="M7 14.5 15.5 6h9.3l1.7 1.7V17L18 25.5a2 2 0 0 1-2.8 0L7 17.3a2 2 0 0 1 0-2.8Z"/>
        <circle cx="21.5" cy="10.5" r="1.8"/>
        <path d="M11 17.3l5.5 5.4"/>
      </>}
      {id === "formats" && <>
        <path d="M10 5h11l5 5v17H10a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/>
        <path d="M21 5v6h5M12.5 16h9m-9 4h9m-9 4h6"/>
        <path d="M5 9v16a5 5 0 0 0 5 5" opacity=".6"/>
      </>}
      {id === "contact" && <>
        <rect x="4.5" y="8" width="23" height="16" rx="2"/>
        <path d="m5 10 11 8 11-8M5 23l8-7m14 7-8-7"/>
        <path d="M16 14c-4-2.6-4-5.2-2.3-5.2 1.1 0 1.8.6 2.3 1.4.5-.8 1.2-1.4 2.3-1.4 1.7 0 1.7 2.6-2.3 5.2Z" fill="currentColor" stroke="none"/>
      </>}
    </svg>
  );
}

export default function QuickNav({ onNavigate, onQuickAccess }: Props) {
  const { language, setLanguage, t } = useLanguage();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [selected, setSelected] = useState<ProjectCase | null>(null);
  const brandTrack = useRef<HTMLDivElement>(null);
  const [offerType, setOfferType] = useState<OfferType>("influ");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const outside = (event: PointerEvent) => {
      if (!drawerRef.current?.contains(event.target as Node)) setDrawerOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setDrawerOpen(false); triggerRef.current?.focus(); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [drawerOpen]);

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
        <div ref={drawerRef} className="quick-drawer"
          onPointerEnter={(event) => { if (event.pointerType === "mouse") setDrawerOpen(true); }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse" && !drawerRef.current?.querySelector(":focus-visible")) setDrawerOpen(false);
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setDrawerOpen(false);
          }}>
          <button ref={triggerRef} type="button" className="quick-drawer__trigger" aria-expanded={drawerOpen}
            aria-controls="quick-drawer-menu" aria-label={t("Acesso rápido", "Quick access")}
            onClick={(event) => {
              const touch = event.nativeEvent instanceof PointerEvent && event.nativeEvent.pointerType !== "mouse";
              if (event.detail === 0 || touch || window.matchMedia("(hover: none)").matches) setDrawerOpen((open) => !open);
              else setDrawerOpen(true);
            }}>
            <span aria-hidden="true">{drawerOpen ? "›" : "‹"}</span>
            <span className="quick-drawer__trigger-label">{t("Mídia kit", "Media kit")}</span>
          </button>
          <nav id="quick-drawer-menu" hidden={!drawerOpen} className="quick-drawer__panel" aria-label={t("Mídia kit — acesso rápido", "Media kit — quick access")}>
            <ul className="quick-drawer__list">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <button type="button" className="quick-drawer__link"
                    onClick={() => {
                      setDrawerOpen(false);
                      if ("panel" in item) { setSelected(null); setOfferType("influ"); setPanel(item.panel); }
                      else onNavigate(item.target);
                    }}>
                    <AppGlyph id={item.id} /><span>{t(item.pt, item.en)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="quick-drawer__switch" onClick={onQuickAccess}>
              {t("Abrir Quick Access", "Open Quick Access")} <span aria-hidden="true">↗</span>
            </button>
          </nav>
        </div>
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
