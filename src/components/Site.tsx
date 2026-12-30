"use client";

import { useCallback, useEffect, useState } from "react";
import CozyCorner from "@/components/CozyCorner/CozyCorner";
import ContentTV from "@/components/ContentTV/ContentTV";
import Quarto from "@/components/Quarto/Quarto";
import QuickNav, { type NavTarget } from "@/components/QuickNav/QuickNav";

import CrystalBallLoading from "@/components/Loading/CrystalBallLoading";
import QuickAccess from "@/components/QuickAccess/QuickAccess";

type Scene = "quarto" | "cozy-corner";
export type Experience = "room" | "quick";
export default function Site({ initialMode = null }: { initialMode?: Experience | null }) {
  const [mode, setMode] = useState<Experience | null>(initialMode);
  const [entryFinished, setEntryFinished] = useState(initialMode !== null);
  const finishEntry = useCallback(() => {
    setEntryFinished(true);
    requestAnimationFrame(() => document.getElementById("experience-main")?.focus({ preventScroll: true }));
  }, []);
  const changeMode = (next: Experience) => {
    setMode(next);
    window.history.replaceState(null, "", next === "quick" ? "/media-kit" : "/room");
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      if (entryFinished) document.getElementById("experience-main")?.focus({ preventScroll: true });
    });
  };
  const [scene, setScene] = useState<Scene>("quarto");
  const [queuedTarget, setQueuedTarget] = useState<NavTarget | null>(null);
  const [openNote, setOpenNote] = useState<"mural" | "relogio" | null>(null);
  const [openFolder, setOpenFolder] = useState<"work" | "projects" | null>(null);
  const [openContact, setOpenContact] = useState(false);

  // única porta de troca de cena — porta, seta de voltar e QuickNav (cross-
  // cena) todos passam por aqui. Sem véu/tela de transição no meio: a cena
  // nova substitui a antiga direto, só já rolada pro próprio topo.
  const switchScene = (next: Scene) => {
    setScene(next);
    requestAnimationFrame(() => {
      document.getElementById("top")?.scrollIntoView({ behavior: "auto", block: "start" });
    });
  };

  const applyTarget = (target: NavTarget) => {
    if (target.scene === "cozy-corner") {
      setOpenFolder(target.openFolder);
      return;
    }
    if ("contact" in target) {
      setOpenContact(true);
      return;
    }
    setOpenNote(target.note);
  };

  const openScrapbook = () => {
    setOpenFolder(null);
    setScene("quarto");
    requestAnimationFrame(() => {
      document.getElementById("meu-scrapbook")?.scrollIntoView({ behavior: "instant", block: "start" });
    });
  };

  const goTo = (target: NavTarget) => {
    if (target.scene === "cozy-corner" && target.openFolder === "work") {
      openScrapbook();
      return;
    }
    if (scene === target.scene) {
      // já está na cena certa: só espera um frame (layout assentar) e aplica
      requestAnimationFrame(() => applyTarget(target));
      return;
    }
    setQueuedTarget(target);
    switchScene(target.scene);
  };

  // assim que a cena muda pra bater com o alvo enfileirado, aplica. O
  // `setQueuedTarget(null)` fica dentro do callback do rAF (não direto no
  // corpo do efeito) — limpa e aplica no mesmo quadro, em vez de dois
  // setState síncronos seguidos no corpo do efeito.
  useEffect(() => {
    if (!queuedTarget || queuedTarget.scene !== scene) return;
    const target = queuedTarget;
    const raf = requestAnimationFrame(() => {
      setQueuedTarget(null);
      applyTarget(target);
    });
    return () => cancelAnimationFrame(raf);
    // "queuedTarget" é consumido manualmente acima — só reage à troca de cena
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  return (
    <>
      {!initialMode && <CrystalBallLoading onChoose={changeMode} onFinished={finishEntry} />}
      <div id="experience-main" inert={!entryFinished} tabIndex={-1} style={{ outline: "none" }}>
      {mode === "quick" && <QuickAccess onRoom={() => changeMode("room")} />}
      {mode === "room" && <>
      <QuickNav onNavigate={goTo} onQuickAccess={() => changeMode("quick")} />

      {scene === "quarto" && (
        <>
        <Quarto
          onDoorClick={() => switchScene("cozy-corner")}
          openNote={openNote}
          onOpenNoteHandled={() => setOpenNote(null)}
          openContact={openContact}
          onOpenContactHandled={() => setOpenContact(false)}
        />
        <ContentTV />
        </>
      )}
      {scene === "cozy-corner" && (
        <CozyCorner
          onBackClick={() => switchScene("quarto")}
          onOpenScrapbook={openScrapbook}
          openFolder={openFolder}
          onOpenFolderHandled={() => setOpenFolder(null)}
        />
      )}
      </>}
      </div>
    </>
  );
}
