"use client";

import { useLanguage } from "@/components/Language";

import { useEffect, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import RoomScene from "@/components/RoomScene/RoomScene";
import type { HotspotDef } from "@/components/RoomScene/types";
import BackArrow from "./BackArrow";
import DesktopPOV from "./DesktopPOV/DesktopPOV";
import MiniDesktopScreen from "./DesktopPOV/MiniDesktopScreen";
import DjiPhotobooth from "./DjiPhotobooth";
import Guestbook from "./Guestbook";
import FichaModal from "@/components/Quarto/FichaModal";
import { COZY_CORNER_HOTSPOTS } from "./hotspots";
import "./CozyCorner.css";

const CAFE_SCENE_WIDTH = 1672;
const CAFE_SCENE_HEIGHT = 941;

// Limites internos do vidro na foto, em pixels. A conversão mantém a
// barra junto ao topo da tela em qualquer enquadramento da cena.
function screenPoint(x: number, y: number) {
  return { x: (x / CAFE_SCENE_WIDTH) * 100, y: (y / CAFE_SCENE_HEIGHT) * 100 };
}

const LAPTOP_SCREEN_CORNERS = {
  tl: screenPoint(642.5, 336),
  tr: screenPoint(1103, 336),
  br: screenPoint(1109.5, 592),
  bl: screenPoint(637, 592),
};

// Ponto de origem do vapor, em porcentagem da foto atual.
const STEAM_POS = { left: 72, top: 10 };

// Versão vertical própria para celular: o quadro ocupa 100% da tela sem
// distorcer ou ampliar demais a fotografia horizontal. Os pontos foram
// medidos na nova imagem (1122 × 1402); o desktop mantém a imagem original.
const MOBILE_CAFE_WIDTH = 1122;
const MOBILE_CAFE_HEIGHT = 1402;
const MOBILE_CAFE_QUERY = "(max-width: 767px) and (orientation: portrait)";

function subscribeMobileCafe(callback: () => void) {
  const media = window.matchMedia(MOBILE_CAFE_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function useMobileCafe() {
  return useSyncExternalStore(
    subscribeMobileCafe,
    () => window.matchMedia(MOBILE_CAFE_QUERY).matches,
    () => false
  );
}

function mobilePoint(x: number, y: number) {
  return { x: (x / MOBILE_CAFE_WIDTH) * 100, y: (y / MOBILE_CAFE_HEIGHT) * 100 };
}

const MOBILE_LAPTOP_SCREEN_CORNERS = {
  tl: mobilePoint(389, 624),
  tr: mobilePoint(730, 624),
  br: mobilePoint(735, 832),
  bl: mobilePoint(385, 832),
};

const MOBILE_LAYOUT = { focalX: 559.5 / MOBILE_CAFE_WIDTH, panTrigger: 1 };
const MOBILE_STEAM_POS = { left: (807 / MOBILE_CAFE_WIDTH) * 100, top: (380 / MOBILE_CAFE_HEIGHT) * 100 };

const MOBILE_BOUNDS: Record<string, Pick<HotspotDef, "cx" | "cy" | "w" | "h">> = {
  breville: { cx: 807 / 1122 * 100, cy: 503 / 1402 * 100, w: 222 / 1122 * 100, h: 244 / 1402 * 100 },
  laptop: { cx: 559.5 / 1122 * 100, cy: 779.5 / 1402 * 100, w: 439 / 1122 * 100, h: 341 / 1402 * 100 },
  dji: { cx: 926 / 1122 * 100, cy: 841 / 1402 * 100, w: 80 / 1122 * 100, h: 204 / 1402 * 100 },
  guestbook: { cx: 225 / 1122 * 100, cy: 1028 / 1402 * 100, w: 410 / 1122 * 100, h: 188 / 1402 * 100 },
};

// o mapa (e o MapLibre) só é baixado quando alguém clica na máquina de café.
const CozyMapModal = dynamic(() => import("@/components/CozyMap/CozyMapModal"), { ssr: false });

type OriginPoint = { x: number; y: number };

function centerOf(el: HTMLElement): OriginPoint {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/**
 * Ponto focal do recorte "cover" do cozy corner (ver RoomScene/layout.ts).
 *
 * `cafe-scene.webp` é 1670×942 (1,77:1) — bem mais próxima das telas
 * comuns que a do quarto (1920×1080 é 1,78:1, 1366×768 é 1,78:1): nessas
 * duas o corte horizontal é praticamente zero. `focalX = 0.524` é o centro
 * do laptop (hotspot `laptop`, cx 52,4%, prioridade 1 — "completo e
 * centralizado"), não o centro geométrico da foto — a diferença dos dois é
 * pequena aqui, mas é ela que garante o laptop sempre centralizado de
 * verdade, em vez de culpa de um "center center" genérico.
 *
 * Em telas estreitas, a foto pode ser explorada horizontalmente.
 */
const COZY_CORNER_LAYOUT = { focalX: 0.524, panTrigger: 0.75 };
const hotspots: HotspotDef[] = [
  ...COZY_CORNER_HOTSPOTS,
  { id: "guestbook", label: "Caderno", destination: "Ficha de contato para marcas", teaser: "vamos criar juntos?", cx: 16.6, cy: 82.5, w: 28, h: 20, enabled: true },
];

/**
 * Cena 2 — o cozy corner (cafeteria). Reaproveitada do `literajules-site`
 * via `cozy-corner-export` — mesma foto, mesmas 5 coordenadas de hotspot
 * medidas no site original (journal/óculos ficaram fora do plano, ver
 * MIDIA-KIT-REUSO.md), agora rodando no `RoomScene` genérico deste projeto
 * em vez do `CafeScene` original (evita duplicar o sistema de quadro/hotspot
 * que já existe aqui).
 *
 * Máquina de café, laptop e câmera DJI abrem algo de verdade (Cozy Map,
 * desktop interativo e selfie redonda). Celular e fones ainda não têm a
 * experiência construída — ficam com `enabled: false`, combinado no export.
 *
 * `onBackClick`: seta fixa no canto esquerdo (`BackArrow`) que avisa o pai
 * (Site.tsx) que o visitante quer voltar pro quarto — mesmo padrão do
 * `onDoorClick` do Quarto: esta cena só avisa, quem decide a transição de
 * verdade é o pai.
 *
 * Sem scroll-section depois desta cena (o antigo "capítulo 3" /
 * scrollytelling foi removido — ver NOTES-conceito-scrollytelling.md na
 * raiz do workspace pra reaproveitar o conceito em outro lugar do site).
 * O cozy corner ocupa só a própria tela, igual ao quarto.
 *
 * `openFolder`/`onOpenFolderHandled`: abertura EXTERNA de uma pasta do
 * laptop pelo menu rápido (`QuickNav`/`Site.tsx` — "Conteúdos"/"Entregas"),
 * sem precisar clicar no hotspot do laptop na foto. Mesmo padrão do
 * `openNote` do Quarto: como não veio de um clique na foto, abre sem
 * zoom-a-partir-do-objeto (`origin: null`) e já com a pasta certa aberta
 * por dentro (`initialFolder`, ver DesktopPOV.tsx).
 */
export default function CozyCorner({
  onBackClick,
  onOpenScrapbook,
  openFolder,
  onOpenFolderHandled,
}: {
  onBackClick: () => void;
  onOpenScrapbook: () => void;
  openFolder?: "work" | "projects" | null;
  onOpenFolderHandled?: () => void;
}) {
  const { t } = useLanguage();
  const mobile = useMobileCafe();
  const steamPos = mobile ? MOBILE_STEAM_POS : STEAM_POS;
  const sceneHotspots = mobile ? hotspots.map((def) => ({ ...def, ...MOBILE_BOUNDS[def.id] })) : hotspots;
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [initialFolder, setInitialFolder] = useState<"work" | "projects" | null>(null);
  const [djiOpen, setDjiOpen] = useState(false);
  const [guestbook, setGuestbook] = useState<{ selfie: string | null } | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [origin, setOrigin] = useState<OriginPoint | null>(null);

  const [steamOn, setSteamOn] = useState(false);

  // abertura externa (menu rápido) — ver doc da prop acima. setState dentro
  // do callback do rAF (não direto no corpo do efeito), mesmo motivo do
  // Quarto.tsx `openNote`.
  useEffect(() => {
    if (!openFolder) return;
    const raf = requestAnimationFrame(() => {
      setOrigin(null);
      setInitialFolder(openFolder);
      setDesktopOpen(true);
      onOpenFolderHandled?.();
    });
    return () => cancelAnimationFrame(raf);
  }, [openFolder, onOpenFolderHandled]);

  const handleActivate = (def: HotspotDef, el: HTMLButtonElement) => {
    setActiveId(def.id);
    if (def.id === "breville") {
      setMapOpen(true);
      return;
    }
    if (def.id === "laptop") {
      setOrigin(centerOf(el));
      setInitialFolder(null); // clique direto no laptop: abre no desktop, sem pasta pré-aberta
      setDesktopOpen(true);
      return;
    }
    if (def.id === "guestbook") {
      setContactOpen(true);
      return;
    }
    if (def.id === "dji") {
      setOrigin(centerOf(el));
      setDjiOpen(true);
      return;
    }
    window.setTimeout(() => setActiveId((cur) => (cur === def.id ? null : cur)), 1200);
  };

  const handleHover = (id: string, hovering: boolean) => {
    if (id === "breville") setSteamOn(hovering);
  };

  return (
    <>
      <RoomScene
        key={mobile ? "mobile-cafe" : "desktop-cafe"}
        id="cozy-corner"
        ariaLabel={t("A cafeteria", "The café")}
        sceneW={mobile ? MOBILE_CAFE_WIDTH : CAFE_SCENE_WIDTH}
        sceneH={mobile ? MOBILE_CAFE_HEIGHT : CAFE_SCENE_HEIGHT}
        imageSrc={mobile ? "/images/cafe/cafe-scene-mobile.webp" : "/images/cafe/cafe-scene.webp"}
        imageAlt="Mesa de madeira numa cafeteria ao lado da janela: MacBook aberto no centro, café gelado com chantilly, caderno aberto, máquina de café Breville ao fundo, câmera DJI, recibo da cafeteria, fones de ouvido e um abajur aceso."
        hotspots={sceneHotspots.map((def) => def.id === "guestbook"
          ? { ...def, teaser: t("vamos criar juntos?", "let’s create together?") }
          : def)}
        onActivate={handleActivate}
        activeId={activeId}
        onHotspotHover={handleHover}
        background={mobile ? "#9a6745" : "var(--cream)"}
        revealOnScroll={false}
        layoutOptions={mobile ? MOBILE_LAYOUT : COZY_CORNER_LAYOUT}
        showPanArrows
      >
        {/* ——— miniatura do desktop, projetada na tela do laptop (ver
            MiniDesktopScreen.tsx) — só decoração, por baixo do hotspot
            `laptop` de verdade (que continua abrindo o DesktopPOV de tela
            cheia no clique). ——— */}
        <MiniDesktopScreen corners={mobile ? MOBILE_LAPTOP_SCREEN_CORNERS : LAPTOP_SCREEN_CORNERS} />
        <div className={`cozy-window-leaves${mobile ? " cozy-window-leaves--mobile" : ""}`} aria-hidden="true">
          <span className="cozy-window-leaf" />
          <span className="cozy-window-leaf" />
          <span className="cozy-window-leaf" />
        </div>

        {/* ——— máquina de café: vapor sobe enquanto o mouse está no
            hotspot `breville` (sem som, a pedido — clique continua
            abrindo o mapa de cafeterias, normalmente — ver handleActivate) ——— */}
        <div
          className={`cozy-steam${steamOn ? " is-on" : ""}`}
          aria-hidden="true"
          style={{ left: `${steamPos.left}%`, top: `${steamPos.top}%` }}
        >
          <span className="cozy-steam__wisp cozy-steam__wisp--1" />
          <span className="cozy-steam__wisp cozy-steam__wisp--2" />
          <span className="cozy-steam__wisp cozy-steam__wisp--3" />
        </div>
      </RoomScene>

      <BackArrow onClick={onBackClick} />

      {mapOpen && <CozyMapModal onClosed={() => setMapOpen(false)} />}
      {desktopOpen && (
        <DesktopPOV
          onClosed={() => {
            setDesktopOpen(false);
            setInitialFolder(null);
          }}
          originPoint={origin}
          initialFolder={initialFolder}
          onOpenScrapbook={onOpenScrapbook}
        />
      )}
      {djiOpen && <DjiPhotobooth onClosed={() => setDjiOpen(false)} originPoint={origin}
        onJournal={(selfie) => { setDjiOpen(false); setGuestbook({ selfie }); }} />}
      {guestbook && <Guestbook selfie={guestbook.selfie} onClosed={() => setGuestbook(null)} />}
      {contactOpen && <FichaModal onClosed={() => setContactOpen(false)} />}
    </>
  );
}
