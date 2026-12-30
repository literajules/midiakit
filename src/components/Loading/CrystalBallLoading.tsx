"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { usePrefersReducedMotion } from "@/lib/motion";
import { useLanguage } from "@/components/Language";
import type { Experience } from "@/components/Site";
import "./CrystalBallLoading.css";

// The crystal reveals the two navigation options instead of automatically entering the room.
const TOTAL = 100;
const TICK_MS = 22; // ~2.2s pra contar até 100 em condições normais

/**
 * `threshold`: a partir de qual % do carregamento essa estrela "acende"
 * (começa a existir/piscar) — o céu vai se povoando conforme o progresso
 * sobe, em vez de todas piscarem juntas desde o primeiro quadro. Duas já
 * começam ligadas (o céu nunca é totalmente vazio) e a última só acende
 * perto de 100%, pra ficar "completo" bem quando a contagem termina.
 */
const STARS = [
  { top: "12%", left: "18%", delay: "0s", size: 3, threshold: 0 },
  { top: "22%", left: "78%", delay: "0.6s", size: 2, threshold: 0 },
  { top: "35%", left: "8%", delay: "1.4s", size: 2, threshold: 6 },
  { top: "8%", left: "52%", delay: "2.1s", size: 3, threshold: 14 },
  { top: "68%", left: "14%", delay: "0.9s", size: 2, threshold: 22 },
  { top: "76%", left: "84%", delay: "1.8s", size: 3, threshold: 30 },
  { top: "48%", left: "90%", delay: "0.3s", size: 2, threshold: 38 },
  { top: "60%", left: "60%", delay: "2.6s", size: 2, threshold: 48 },
  { top: "85%", left: "40%", delay: "1.1s", size: 3, threshold: 58 },
  { top: "18%", left: "35%", delay: "2.9s", size: 2, threshold: 68 },
  { top: "40%", left: "68%", delay: "1.6s", size: 2, threshold: 80 },
  { top: "90%", left: "70%", delay: "0.5s", size: 2, threshold: 92 },
];

export default function CrystalBallLoading({ onChoose, onFinished }: { onChoose: (mode: Experience) => void; onFinished: () => void }) {
  const { t, language, setLanguage } = useLanguage();
  const firstChoice = useRef<HTMLButtonElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [count, setCount] = useState(reduced ? TOTAL : 0);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [hiding, setHiding] = useState(false);
  const [gone, setGone] = useState(false);
  const displayedCount = reduced ? TOTAL : count;

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setCount((c) => {
        if (c >= TOTAL) {
          window.clearInterval(id);
          return TOTAL;
        }
        return c + 1;
      });
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [reduced]);

  // pequeno respiro depois de chegar a 100% antes de disparar a saída — dá
  // tempo de ver a contagem "fechar" antes da tela começar a sair.
  useEffect(() => {
    if (displayedCount < TOTAL || ready) return;
    const t = window.setTimeout(() => setReady(true), reduced ? 150 : 420);
    return () => window.clearTimeout(t);
  }, [displayedCount, ready, reduced]);

  // trava a rolagem da PÁGINA enquanto a tela de loading ainda existir —
  // mesma técnica de SceneModal/CozyMapModal (trava + devolve exatamente
  // como estava), só que aplicada ao documento inteiro. Sem scroll-reveal
  // nenhum pra destravar: só libera quando a tela some de vez (`gone`).
  useEffect(() => {
    if (gone) return;
    const root = document.documentElement;
    const prev = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    return () => {
      root.style.overflow = prev.overflow;
      root.style.paddingRight = prev.paddingRight;
    };
  }, [gone]);

  useEffect(() => {
    overlay.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (ready) firstChoice.current?.focus({ preventScroll: true });
  }, [ready]);

  const choose = (mode: Experience) => {
    if (leaving || hiding || gone) return;
    onChoose(mode);
    if (reduced) {
      setGone(true);
      onFinished();
    } else setLeaving(true);
  };

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => setHiding(true), 420);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    if (!hiding) return;
    const timer = window.setTimeout(() => {
      setGone(true);
      onFinished();
    }, 600);
    return () => window.clearTimeout(timer);
  }, [hiding, onFinished]);

  // 0 → 1, usado pra "a bola reage ao progresso" (aura/brilho) — ver CSS
  // (--crystal-progress).
  const progress = displayedCount / TOTAL;

  if (gone) return null;

  return (
    <div
      ref={overlay}
      className={`crystal-loading${ready ? " is-ready" : ""}${leaving ? " is-leaving" : ""}${hiding ? " is-hiding" : ""}`}
      role="dialog" aria-modal="true" aria-label={t("Escolha sua experiência", "Choose your experience")} tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const buttons = Array.from(overlay.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);
        if (!buttons.length) { event.preventDefault(); return; }
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === overlay.current)) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }}
    >
      <div className="crystal-loading__orbit-lines" aria-hidden="true"><i/><i/><i/></div>
      <div className="crystal-loading__flicker-light" aria-hidden="true" />
      <div className="crystal-loading__stars" aria-hidden="true">
        {STARS.map((s, i) => (
          <span
            key={i}
            className={`crystal-loading__star${displayedCount >= s.threshold ? " is-on" : ""}`}
            style={{ top: s.top, left: s.left, animationDelay: s.delay, width: s.size, height: s.size }}
          />
        ))}
      </div>

      {/* ——— wordmark "escrito à mão": não troquei a arte (continua o PNG
          de sempre) — é um clip-path animado, com borda levemente
          inclinada (não uma linha reta) e uma pequena pausa no meio
          (entre "Litera" e "Jules"), simulando a pena levantando entre as
          duas palavras, mais um pontinho de brilho acompanhando a ponta da
          "pena" conforme ela avança. ——— */}
      <div className="crystal-loading__brand-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/wordmark.png" alt="Literajules" className="crystal-loading__brand" />
        <span className="crystal-loading__brand-pen" aria-hidden="true" />
      </div>

      {/* `--crystal-progress`: a aura e o brilho da bola crescem com ela
          (ver CrystalBallLoading.css) — a bola passa a "reagir" ao
          carregamento de verdade, em vez de só flutuar/pulsar num loop
          que não tem nada a ver com o número ao lado. */}
      <div className="crystal-loading__orb" style={{ "--crystal-progress": progress } as CSSProperties}>
        <span className="crystal-loading__aura" aria-hidden="true" />
        <span className="crystal-loading__progress-glow" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/loading/crystal-ball.png" alt="" aria-hidden="true" className="crystal-loading__ball" />
        {/* clarão no instante em que a tela começa a sair sozinha — a bola
            "revela" e, só então, o resto da cena esmaece (ver .is-leaving /
            .is-hiding). */}
        <span className={`crystal-loading__flash${leaving ? " is-on" : ""}`} aria-hidden="true" />
      </div>

      {!ready ? (
        <p className="crystal-loading__count" role="status">
          <span className="sr-only">{t("Carregando, ", "Loading, ")}</span>{displayedCount}%
        </p>
      ) : (
        <div className="crystal-choice">
          <h1>{t("escolha sua experiência", "choose your experience")}</h1>
          <div className="crystal-choice__grid">
            <button ref={firstChoice} type="button" disabled={leaving} onClick={() => choose("room")}>
              <span className="crystal-choice__icon" aria-hidden="true">✧</span>
              <strong>The Cozy Room</strong>
              <span>{t("Explore o meu universo interativo", "Explore my interactive world")}</span>
              <i aria-hidden="true">→</i>
            </button>
            <button type="button" disabled={leaving} onClick={() => choose("quick")}>
              <span className="crystal-choice__icon" aria-hidden="true">↗</span>
              <strong>Quick Access</strong>
              <span>{t("Mídia kit & portfólio", "Media kit & portfolio")}</span>
              <i aria-hidden="true">→</i>
            </button>
          </div>
          <div className="crystal-choice__language" role="group" aria-label={t("Idioma", "Language")}>
            <button type="button" lang="pt-BR" aria-pressed={language === "pt"} onClick={() => setLanguage("pt")}>PT</button>
            <button type="button" lang="en" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>ENG</button>
          </div>
        </div>
      )}
    </div>
  );
}
