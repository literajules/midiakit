"use client";

import { useRef, useState } from "react";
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

const FORMATS = [
  { name: "Reels", pt: "Vídeos para Instagram", en: "Instagram videos" },
  { name: "TikTok", pt: "Conteúdo nativo da plataforma", en: "Platform-native content" },
  { name: "Stories", pt: "Rituais e experiências do dia a dia", en: "Everyday rituals and experiences" },
  { name: "UGC", pt: "Conteúdo para os canais da marca", en: "Content for brand channels" },
  { name: "YouTube", pt: "Narrativas em vídeo", en: "Video storytelling" },
  { name: "Eventos e viagens", enName: "Events & travel", pt: "Experiências e ativações", en: "Experiences and activations" },
];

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

  const scrollBrands = (direction: -1 | 1) => {
    const track = brandTrack.current;
    if (track) track.scrollBy({ left: direction * Math.max(120, track.clientWidth * 0.8) });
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
                    if ("panel" in item) { setSelected(null); setPanel(item.panel); }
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
        <SceneModal onClosed={closePanel} dialogClassName={panel === "brands" ? "quick-nav-panel quick-nav-panel--finder" : "quick-nav-panel"} aria-labelledby="quick-nav-panel-title">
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
            {panel !== "brands" && <>
              <span className="quick-nav-panel__eyebrow">LITERAJULES · MEDIA KIT</span>
              <h2 id="quick-nav-panel-title">{t("Formatos & entregas", "Collaboration formats")}</h2>
            </>}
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
                    <span className="brand-finder__count">{brands.length} {t("marcas", "brands")}</span>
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
                  <span className="brand-finder__scroll-hint">{t("Deslize para explorar", "Swipe to explore")} <span aria-hidden="true">↔</span></span>
                </>
              )
            ) : (
              <>
                <p>{t("Possibilidades de colaboração para diferentes objetivos de campanha.", "Creative collaborations for different campaign goals.")}</p>
                <div className="quick-nav-panel__formats">
                  {FORMATS.map((format) => (
                    <div key={format.name}>
                      <h3>{t(format.name, format.enName ?? format.name)}</h3>
                      <p>{t(format.pt, format.en)}</p>
                    </div>
                  ))}
                </div>
                <button type="button" className="quick-nav-panel__back" onClick={() => navigate({ scene: "cozy-corner", openFolder: "work" })}>{t("Ver conteúdos autorais →", "Explore original content →")}</button>
                <button type="button" className="quick-nav-panel__back" onClick={() => navigate({ scene: "cozy-corner", openFolder: "projects" })}>{t("Ver campanhas realizadas →", "See past campaigns →")}</button>
              </>
            )}
            {panel === "brands" ? (
              <footer className="brand-finder__footer">
                <button type="button" className="brand-finder__contact" onClick={() => navigate({ scene: "quarto", contact: true })}>
                  {t("Vamos criar juntos?", "Let's create together?")} <span aria-hidden="true">↗</span>
                </button>
              </footer>
            ) : (
              <button type="button" className="quick-nav-panel__cta" onClick={() => navigate({ scene: "quarto", contact: true })}>{t("Vamos criar juntos?", "Let's create together?")} ♡</button>
            )}
          </div>
        </SceneModal>
      )}
    </>
  );
}
