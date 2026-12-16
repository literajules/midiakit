"use client";

import { useLanguage } from "@/components/Language";

import { useEffect, useState } from "react";
import RoomScene from "@/components/RoomScene/RoomScene";
import SceneModal from "@/components/SceneModal/SceneModal";
import type { HotspotDef } from "@/components/RoomScene/types";
import { playPhoneRing, playSound } from "@/lib/sound";
import BookReceiptModal from "./BookReceiptModal";
import DoorInvite from "./DoorInvite";
import FichaModal from "./FichaModal";
import NoteModal from "./NoteModal";
import PlaylistModal from "./PlaylistModal";
import { QUARTO_HOTSPOTS } from "./hotspots";
import "./Quarto.css";

type OriginPoint = { x: number; y: number };

function centerOf(el: HTMLElement): OriginPoint {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

// Permite explorar toda a largura do quarto sempre que a foto excede a tela.
type Outfit = {
  label: string;
  image: string;
  blink?: string;
  shift?: string;
  shiftBlink?: string;
};

const DOLL_LOOKS: Record<"dress" | "pajamas" | "denim" | "cognac" | "bustier", Outfit> = {
  dress: { label: "vestido branco", image: "jules-doll.webp", blink: "jules-doll-dress-blink.webp", shift: "jules-doll-dress-shift.webp", shiftBlink: "jules-doll-dress-shift-blink.webp" },
  pajamas: { label: "pijama rosa", image: "jules-doll-pajamas.webp", blink: "jules-doll-pajamas-blink.webp", shift: "jules-doll-pajamas-shift.webp", shiftBlink: "jules-doll-pajamas-shift-blink.webp" },
  denim: { label: "jeans e camiseta", image: "jules-doll-denim.webp", blink: "jules-doll-denim-blink.webp" },
  cognac: { label: "saia midi e botas", image: "jules-doll-cognac.webp", blink: "jules-doll-cognac-blink.webp" },
  bustier: { label: "corset e poá", image: "jules-doll-bustier.webp" },
};

type DollLook = keyof typeof DOLL_LOOKS;
const DOLL_LOOK_OPTIONS: DollLook[] = ["dress", "pajamas", "denim", "cognac", "bustier"];
const CLOSET_RACK: DollLook[] = ["dress", "pajamas", "denim", "bustier", "cognac"];

const QUARTO_LAYOUT = { focalX: 0.6, panTrigger: 1 };

/**
 * Cena 1 — o quarto. Primeira seção interativa do mídia kit.
 *
 * Objetos ligados: telefone (ficha), toca-discos (playlist), quadro de
 * recados (métricas de público), relógio (métricas/números), interruptor
 * (troca de iluminação), porta (gatilho pro cozy corner), livro (recibo).
 *
 * Luz (interruptor) e porta (hover) agora usam as 4 fotos reais que a
 * Jules gerou (dia/noite × fechada/entreaberta) em crossfade, em vez de
 * aproximação por CSS — ver bg-0X-*.png.
 *
 * Som: clique do interruptor (`handleActivate`) e o telefone "tocando"
 * assim que o mouse encosta nele (`handleHover`, via `onHotspotHover`) —
 * ver `lib/sound.ts`. Mudo globalmente, controlado pelo `SoundToggle` no
 * canto da tela (fora desta cena, vive no layout).
 *
 * `onDoorClick`: só avisa o pai (Site.tsx) que a porta foi clicada — quem
 * decide o que acontece depois (véu de transição + troca pra cena do cozy
 * corner) é o pai, não esta cena.
 *
 * `openNote`/`onOpenNoteHandled`: abertura EXTERNA do mural ou do relógio,
 * pelo menu rápido (`QuickNav`/`Site.tsx` — "números"/"público"), sem
 * precisar clicar no hotspot na foto. Como não veio de um clique, não há
 * elemento de origem pra zoom-a-partir-do-objeto — abre centralizada
 * (`origin: null`, ver `SceneModal`). `onOpenNoteHandled` avisa o pai que
 * já abriu, pra ele limpar o pedido (senão reabriria a cada re-render).
 */
export default function Quarto({
  onDoorClick,
  openNote,
  onOpenNoteHandled,
  openContact,
  onOpenContactHandled,
  revealOnScroll = false,
}: {
  onDoorClick: () => void;
  openNote?: "mural" | "relogio" | null;
  onOpenNoteHandled?: () => void;
  /** abertura EXTERNA da ficha de contato (telefone), pelo atalho
   * "Contato" do QuickNav — mesmo padrão de `openNote` acima. */
  openContact?: boolean;
  onOpenContactHandled?: () => void;
  /** `true` só na primeira vez que o quarto aparece (ver doc em Site.tsx). */
  revealOnScroll?: boolean;
}) {
  const { t } = useLanguage();
  const lookName = (look: DollLook) => t(DOLL_LOOKS[look].label, {
    dress: "white dress", pajamas: "pink pajamas", denim: "jeans and a tee",
    cognac: "midi skirt and boots", bustier: "corset and polka dots",
  }[look]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  // padrão: luz acesa (quarto abre de dia/iluminado) — a pessoa apaga no
  // interruptor se quiser.
  const [roomDark, setRoomDark] = useState(false);
  const [chosenLook, setChosenLook] = useState<DollLook | null>(null);
  const [closetOpen, setClosetOpen] = useState(false);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const dollLook = chosenLook ?? (roomDark ? "pajamas" : "dress");
  const doorHover = hoveredId === "porta";
  const swaySuffix = roomDark ? "noite" : "dia";

  const [contactOpen, setContactOpen] = useState(false);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [note, setNote] = useState<"mural" | "relogio" | null>(null);
  const [origin, setOrigin] = useState<OriginPoint | null>(null);
  // com QUALQUER pop-up aberto, o fundo (foto do quarto) fica TOTALMENTE
  // fixo — não só sem pular de posição (isso já é garantido por
  // `scrollbar-gutter: stable` em globals.css), mas também sem nenhuma
  // animação ambiente rodando por baixo do véu (ver `.quarto-decor` em
  // Quarto.css): a planta/relógio balançando, o brilho do disco girando,
  // as notas musicais, o brilho do mural e o cursor do convite da porta
  // todos pausam enquanto um modal estiver em cima.
  const anyModalOpen = closetOpen || contactOpen || playlistOpen || bookOpen || note !== null;

  // abertura externa (menu rápido) — ver doc da prop acima. Os setState
  // ficam dentro do callback do rAF (não direto no corpo do efeito): evita
  // os 3 setState síncronos em sequência no corpo do efeito.
  useEffect(() => {
    if (!openNote) return;
    const raf = requestAnimationFrame(() => {
      setOrigin(null);
      setNote(openNote);
      onOpenNoteHandled?.();
    });
    return () => cancelAnimationFrame(raf);
  }, [openNote, onOpenNoteHandled]);

  // idem, pra ficha de contato (atalho "Contato" do QuickNav)
  useEffect(() => {
    if (!openContact) return;
    const raf = requestAnimationFrame(() => {
      setContactOpen(true);
      onOpenContactHandled?.();
    });
    return () => cancelAnimationFrame(raf);
  }, [openContact, onOpenContactHandled]);

  const handleActivate = (def: HotspotDef, el: HTMLButtonElement) => {
    setActiveId(def.id);

    switch (def.id) {
      case "telefone":
        setContactOpen(true);
        return;
      case "toca-discos":
        setPlaylistOpen(true);
        return;
      case "livro":
        setBookOpen(true);
        return;
      case "mural":
        setOrigin(centerOf(el));
        setNote("mural");
        return;
      case "relogio":
        setOrigin(centerOf(el));
        setNote("relogio");
        return;
      case "interruptor":
        playSound("switch");
        setRoomDark((v) => !v);
        setChosenLook(null);
        return;
      case "porta":
        onDoorClick();
        return;
      default:
        window.setTimeout(() => setActiveId((cur) => (cur === def.id ? null : cur)), 1200);
    }
  };

  const handleHover = (id: string, hovering: boolean) => {
    setHoveredId(hovering ? id : null);
    // "encostar" no telefone e ele tocar — só no instante em que o mouse
    // entra (hovering vira true), não repete enquanto fica parado em cima.
    // Toque curto (~0,3s, ver playPhoneRing).
    if (id === "telefone" && hovering) playPhoneRing();
  };

  return (
    <>
      <RoomScene
        id="quarto"
        ariaLabel={t("O quarto", "The bedroom")}
        sceneW={1536}
        sceneH={659}
        imageSrc="/images/quarto/bg-01-dia-fechada.png"
        imageAlt="Quarto cozy da Jules: cama de bolinhas, cômoda com toca-discos e telefone vintage, relógio de gato, quadro de recados, luminária de papel e porta branca."
        hotspots={QUARTO_HOTSPOTS}
        onActivate={handleActivate}
        activeId={activeId}
        onHotspotHover={handleHover}
        background="var(--cream)"
        revealOnScroll={revealOnScroll}
        layoutOptions={QUARTO_LAYOUT}
        showPanArrows
      >
        {/* ——— as outras 3 fotos (dia+entreaberta, noite+fechada, noite+entreaberta)
            empilhadas por cima da base (dia+fechada), cada uma some/aparece
            por opacidade conforme o estado — crossfade entre fotos reais,
            sem CSS tentando fingir luz ou porta abrindo. ——— */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/quarto/bg-02-dia-aberta.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="quarto-bg-layer"
          style={{ opacity: !roomDark && doorHover ? 1 : 0 }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/quarto/bg-03-noite-fechada.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="quarto-bg-layer"
          style={{ opacity: roomDark && !doorHover ? 1 : 0 }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/quarto/bg-04-noite-aberta.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="quarto-bg-layer"
          style={{ opacity: roomDark && doorHover ? 1 : 0 }}
        />

        {/* ——— tratamento de imagem: brilho das luminárias acesas +
            vinheta leve (sombreamento). O grain já existe globalmente
            (globals.css `--grain`), por isso não repete aqui. Ficam FORA
            do `.quarto-decor` abaixo de propósito: não têm animação
            contínua (só opacidade ligada ao estado da luz), então não
            precisam pausar com um pop-up aberto. ——— */}
        <div
          className={`quarto-light-glow quarto-light-glow--lustre${roomDark ? " is-night" : ""}`}
          aria-hidden="true"
          style={{ left: "49.3%", top: "10.7%" }}
        />
        <div className="quarto-light-glow quarto-light-glow--abajur" aria-hidden="true" style={{ left: "27%", top: "45%" }} />
        <div className="quarto-vignette" aria-hidden="true" />

        {/* ——— tudo com animação CONTÍNUA (sem depender de um evento único)
            mora aqui dentro: a planta/rabo do relógio balançando, o brilho
            do disco girando, as notas musicais e o cursor do convite da
            porta. Com qualquer pop-up aberto (`anyModalOpen`), tudo isso
            pausa (`.is-frozen`, ver Quarto.css) — o fundo fica
            COMPLETAMENTE fixo atrás do véu, não só sem pular de posição. */}
        <div className={`quarto-decor${anyModalOpen ? " is-frozen" : ""}`}>
          {/* camadas de balanço ambiente — cada uma é um recorte da própria
              foto, posicionado exatamente por cima do original; a pequena
              rotação revela só a borda emplumada (margem com alpha
              esmaecido), por isso não aparece "costura". A planta da
              janela parou de balançar (só a do vaso e o rabo do relógio);
              troca pra versão "noite" junto com a luz. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={`planta-porta-${swaySuffix}`}
            src={`/images/quarto/sway-planta-porta-${swaySuffix}.png`}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="quarto-sway quarto-sway--planta-porta"
            style={{ left: "61.65%", top: "44.6%", width: "9.64%", height: "27.9%" }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={`relogio-rabo-${swaySuffix}`}
            src={`/images/quarto/sway-relogio-rabo-${swaySuffix}.png`}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="quarto-sway quarto-sway--relogio-rabo"
            style={{ left: "30.08%", top: "21.24%", width: "5.4%", height: "11.84%" }}
          />

          {/* telefone: tentativa de hover (fone tremendo) removida — o recorte
              deixava pedaço do fundo visível ao mover. Fica só com o hotspot
              normal por enquanto. */}

          {/* ——— mural: brilho abstrato só no hover, sem duplicar a foto ———
              Tentativa anterior sobrepunha uma cópia dos papéis
              (`sway-mural-papers-*.png`) por cima da foto pra simular
              "levantar" — mas esse recorte não é um crop pixel-a-pixel do
              original (é uma geração separada), então qualquer posição
              mostrava as duas camadas ligeiramente desalinhadas: texto e
              fotos duplicados, embaralhados. Esta versão não duplica nada —
              só um brilho quente e abstrato por cima da área do mural, sem
              nenhum conteúdo da foto por baixo pra desalinhar. */}
          <div
            className={`quarto-mural-glow${hoveredId === "mural" ? " is-on" : ""}`}
            aria-hidden="true"
            style={{ left: "85.6%", top: "5.85%", width: "14.8%", height: "36.5%" }}
          />

          {/* ——— toca-discos: disco + braço isolados do fundo ———
              o disco, fotografado em ângulo, é uma ELIPSE achatada, não um
              círculo — por isso ele nunca gira de verdade (giraria "cambaleando",
              já que rotacionar a imagem rotacionaria a elipse inteira). Em vez
              disso, o disco fica fixo (sem nenhuma transformação, encaixe
              perfeito com a foto de base) e um brilho gira POR DENTRO do
              recorte elíptico (clip fixo), simulando o reflexo de um disco de
              verdade girando. O braço/agulha tem uma rotação pequena e
              mecânica, de verdade. */}
          <div className="quarto-disc" style={{ left: "21.94%", top: "48.71%", width: "3.52%", height: "3.03%" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/images/quarto/sway-disco-${swaySuffix}.png`} alt="" aria-hidden="true" draggable={false} />
            <span className={`quarto-disc-shine${hoveredId === "toca-discos" ? " is-on" : ""}`} aria-hidden="true" />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={`braco-${swaySuffix}`}
            src={`/images/quarto/sway-braco-${swaySuffix}.png`}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`quarto-arm${hoveredId === "toca-discos" ? " is-playing" : ""}`}
            style={{ left: "22.79%", top: "47.34%", width: "4.88%", height: "4.25%" }}
          />

          {/* porta: seta fina + convite, no vão de parede entre a planta e a
              porta (não cobre o mural). Visível no hover OU foco por teclado
              do hotspot; em touch, o próprio CSS mostra uma versão discreta
              sempre visível (ver DoorInvite.css). */}
          <DoorInvite visible={doorHover} night={roomDark} frozen={anyModalOpen} />

          {/* notas musicais brancas + giro leve do disco ao passar o mouse no toca-discos */}
          <div
            className={`quarto-turntable-fx${hoveredId === "toca-discos" ? " is-on" : ""}`}
            aria-hidden="true"
            style={{ left: "18.6%", top: "47.8%" }}
          >
            <span className="quarto-note quarto-note--1">♪</span>
            <span className="quarto-note quarto-note--2">♫</span>
            <span className="quarto-note quarto-note--3">♪</span>
          </div>
        </div>
        <figure className={`quarto-doll${roomDark ? " quarto-doll--night" : ""}${anyModalOpen ? " quarto-doll--paused" : ""}`}>
          {DOLL_LOOK_OPTIONS.map((look) => (
            <div key={look} hidden={look !== dollLook} className={DOLL_LOOKS[look].shift ? "quarto-doll__outfit quarto-doll__outfit--animated" : "quarto-doll__outfit"}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/quarto/${DOLL_LOOKS[look].image}`} alt="Jules em versão boneca de papel" draggable={false} />
              {DOLL_LOOKS[look].blink && <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/quarto/${DOLL_LOOKS[look].blink}`} alt="" draggable={false} className={`quarto-doll__blink${look === "denim" || look === "cognac" ? " quarto-doll__blink--glasses" : ""}`} />
              </>}
              {DOLL_LOOKS[look].shift && <div className="quarto-doll__shift" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/images/quarto/${DOLL_LOOKS[look].shift}`} alt="" draggable={false} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/images/quarto/${DOLL_LOOKS[look].shiftBlink}`} alt="" draggable={false} className="quarto-doll__blink" />
              </div>}
            </div>
          ))}
          <button className="quarto-doll__closet-button" type="button" aria-label={t("Abrir closet da Jules", "Open Jules’s closet")}
            aria-haspopup="dialog" onClick={() => { setDoorsOpen(false); setClosetOpen(true); }}>
            <span aria-hidden="true">+</span>
          </button>
        </figure>
      </RoomScene>

      {closetOpen && (
        <SceneModal dialogClassName="quarto-closet" aria-labelledby="quarto-closet-title" onClosed={() => setClosetOpen(false)}>
          <h2 id="quarto-closet-title" className="quarto-closet__title">{t("closet da jules", "jules’s closet")}</h2>
          <div className="quarto-closet__cabinet"
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse" && !event.currentTarget.querySelector(":focus-visible")) {
                setDoorsOpen(false);
              }
            }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/quarto/closet-open.webp" alt="" draggable={false} />
            {!doorsOpen && <button className="quarto-closet__doors" type="button" aria-label={t("Abrir as portas do armário", "Open the closet doors")}
              onPointerMove={(event) => { if (event.pointerType === "mouse") setDoorsOpen(true); }}
              onClick={() => {
                const firstOutfit = document.getElementById("quarto-closet-first-outfit");
                setDoorsOpen(true);
                requestAnimationFrame(() => firstOutfit?.focus());
              }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/quarto/closet-closed.png" alt="" draggable={false} />
            </button>}
            <div className="quarto-closet__rack" hidden={!doorsOpen}>
              {CLOSET_RACK.map((look, index) => (
                <button type="button" key={look} id={index === 0 ? "quarto-closet-first-outfit" : undefined}
                  aria-label={lookName(look)} aria-pressed={dollLook === look}
                  onClick={() => { setChosenLook(look); setClosetOpen(false); }}>
                  <span>{lookName(look)}</span>
                </button>
              ))}
            </div>
          </div>
        </SceneModal>
      )}
      {contactOpen && <FichaModal onClosed={() => setContactOpen(false)} />}
      {playlistOpen && <PlaylistModal onClosed={() => setPlaylistOpen(false)} />}
      {bookOpen && <BookReceiptModal onClosed={() => setBookOpen(false)} />}
      {note === "mural" && (
        <NoteModal
          onClosed={() => setNote(null)}
          originPoint={origin}
          title={t("quem tá por aqui", "who’s here")}
          titleId="mural-note-title"
          chart={{
            ariaLabel: t("Distribuição por gênero em 15/12/2026: 97,2% mulheres, 2,8% homens", "Gender distribution on Dec 15, 2026: 97.2% women, 2.8% men"),
            slices: [
              { label: t("mulheres", "women"), value: 97.2 },
              { label: t("homens", "men"), value: 2.8 },
            ],
          }}
          fields={[
            { value: t("97,2%", "97.2%"), label: t("público feminino", "women"), description: t("15 dez/2026", "Dec 15, 2026") },
            { value: t("73,6%", "73.6%"), label: t("entre 18 e 34 anos", "ages 18–34"), description: t("15 dez/2026", "Dec 15, 2026") },
            { value: "42%", label: t("entre 25 e 34 anos", "ages 25–34"), description: t("faixa principal · dez/2026", "top age group · Dec 2026") },
            { value: t("95,6%", "95.6%"), label: t("público no Brasil", "audience in Brazil"), description: t("Portugal: 2,6% · nov/2026", "Portugal: 2.6% · Nov 2026") },
          ]}
        />
      )}
      {note === "relogio" && (
        <NoteModal
          onClosed={() => setNote(null)}
          originPoint={origin}
          title={t("números de agora", "the numbers right now")}
          titleId="clock-note-title"
          fields={[
            { value: t("31.059", "31,059"), label: t("seguidores no Instagram", "Instagram followers"), description: t("+52,7% · +10.711 líquidos em 30d", "+52.7% · +10,711 net in 30d") },
            { value: t("20,6 mil", "20.6K"), label: t("views por Reel", "views per Reel"), description: t("média dos 9 melhores · 30d", "top 9 average · 30d") },
            { value: t("27,1 mil", "27.1K"), label: t("views por post", "views per post"), description: t("média dos 8 melhores · 30d", "top 8 average · 30d") },
            { value: t("5,8 mil", "5.8K"), label: t("views por Story", "views per Story"), description: t("média dos 9 melhores · 30d", "top 9 average · 30d") },
            { value: t("1,31 mi", "1.31M"), label: t("visualizações", "views"), description: t("16 nov – 15 dez/2026", "Nov 16 – Dec 15, 2026") },
            { value: t("519,8 mil", "519.8K"), label: t("visualizadores", "viewers"), description: t("16 nov – 15 dez/2026", "Nov 16 – Dec 15, 2026") },
          ]}
        />
      )}
    </>
  );
}
