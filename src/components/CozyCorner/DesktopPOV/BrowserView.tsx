"use client";

import { useState } from "react";
import DesktopWindow from "./DesktopWindow";
import "./BrowserView.css";

import { useLanguage } from "@/components/Language";

type ProfileBookmark = {
  label: string;
  url: string;
  badge: { icon: "text"; text: string; background: string } | { icon: "instagram" | "substack"; background: string };
} & (
  | { id: "instagram" | "linkedin"; screenshotSrc: string; screenshotAlt: string }
  | { id: "substack" }
);

type ProfileId = ProfileBookmark["id"];

const TABS: ProfileBookmark[] = [
  {
    id: "instagram",
    label: "Instagram",
    url: "https://www.instagram.com/literajules",
    screenshotSrc: "/images/desktop/browser/instagram-screenshot.png",
    screenshotAlt: "Print do perfil do Instagram @literajules",
    badge: { icon: "instagram", background: "linear-gradient(135deg, #f58529, #dd2a7b, #8134af, #515bd4)" },
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/in/juliaguyer/",
    screenshotSrc: "/images/desktop/browser/linkedin-screenshot.png",
    screenshotAlt: "Print do perfil do LinkedIn de Julia Guyer",
    badge: { icon: "text", text: "in", background: "#0a66c2" },
  },
  {
    id: "substack",
    label: "Substack",
    url: "https://literajules.substack.com/p/eu-sou-a-minha-propria-figueira?utm_source=direct&r=8u4v3i&utm_campaign=post-expanded-share&utm_medium=post%20viewer",
    badge: { icon: "substack", background: "#ff6719" },
  },
];

function SubstackGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" fill="white">
      <path d="M3 2h18v2H3zM3 6h18v2H3zM3 10h18v12l-9-5-9 5z" />
    </svg>
  );
}

function ArticleCover({ url }: { url: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" lang="pt-BR" className="browser-view__article">
      <span style={{ letterSpacing: "0.18em", fontSize: 12 }}>LITERAJULES</span>
      <svg width="98" height="94" viewBox="0 0 100 96" aria-hidden="true">
        <path fill="#65724a" d="M48 32Q21 41 10 10Q41 9 48 32M47 31Q57 3 88 7Q72 34 47 31"/>
        <path stroke="#595436" strokeWidth="2" fill="none" d="M44 43Q53 26 41 13M48 29L23 17M48 30L73 13"/>
        <path fill="#60233e" d="M43 31Q53 41 66 52C103 89 24 111 23 70C23 53 42 47 43 31"/>
        <path fill="#ffdfb9" d="M45 40C48 50 70 55 69 71C68 92 30 91 30 70C30 58 43 51 45 40"/>
        <path fill="#ac4351" d="M46 49C51 57 65 59 65 70C65 85 35 86 35 70C35 62 44 57 46 49"/>
        <path stroke="#ffc48f" strokeWidth="2" strokeLinecap="round" d="M47 59v2m-6 5v1m12-4v1m5 5v1m-9-1v1m-6 4v1m10 0v1"/>
      </svg>
      <strong style={{ font: "italic clamp(26px, 7cqi, 44px)/1.1 Georgia, serif", maxWidth: "13ch" }}>
        eu sou a minha própria figueira
      </strong>
      <span>por Júlia Guyer</span>
    </a>
  );
}

/** Glifo do Instagram desenhado na mão (quadrado arredondado + lente +
 * "flash" no canto) — não é o logo oficial pixel a pixel, mas lê como
 * Instagram de longe, sem precisar de um arquivo de imagem só pra isso. */
function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4.4" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="17.3" cy="6.7" r="1.1" fill="#fff" />
    </svg>
  );
}

type Props = {
  onClosed: () => void;
  onFocus: () => void;
  zIndex: number;
  initialOffset?: { x: number; y: number };
};

export default function BrowserView({ onClosed, onFocus, zIndex, initialOffset }: Props) {
  const { t } = useLanguage();
  const [activeId, setActiveId] = useState<ProfileId>("instagram");
  const current = TABS.find((t) => t.id === activeId) ?? TABS[0];
  const addressText = current.url.split("?")[0].replace(/^https?:\/\//, "");

  const tabs = (
    <div className="browser-view__tabs" role="tablist" aria-label="Abas abertas">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-label={tab.label}
          aria-selected={activeId === tab.id}
          className={`browser-view__tab${activeId === tab.id ? " is-active" : ""}`}
          onClick={() => setActiveId(tab.id)}
        >
          <span className="browser-view__tab-icon" aria-hidden="true" style={{ background: tab.badge.background }}>
            {tab.badge.icon === "instagram" ? <InstagramGlyph /> : tab.badge.icon === "substack" ? <SubstackGlyph /> : tab.badge.text}
          </span>
          <span className="browser-view__tab-label">{tab.label}</span>
        </button>
      ))}
    </div>
  );

  return (
    <DesktopWindow
      className="browser-view"
      titleBarContent={tabs}
      onClose={onClosed}
      onFocus={onFocus}
      zIndex={zIndex}
      initialOffset={initialOffset}
      maximizable={false}
    >
      <style>{`
        .browser-view__tabs, .browser-view__scroll { container-type: inline-size; }
        @container (max-width: 345px) {
          .browser-view__tab { padding: 5px 6px; gap: 4px; font-size: 12px; }
        }
        @container (max-width: 275px) {
          .browser-view__tab:not(.is-active) .browser-view__tab-label { display: none; }
          .browser-view__tab { flex: 1; justify-content: center; }
          .browser-view__tab.is-active { flex: 2; }
        }
        .browser-view__article {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 20px; min-height: 100%; box-sizing: border-box; padding: 24px 12px;
          background: #fff9ef; color: #65263b; text-align: center; text-decoration: none;
          font: 16px Georgia, serif;
        }
        .browser-view__article:hover strong { text-decoration: underline 1px; text-underline-offset: 5px; }
      `}</style>
      <div className="browser-view__addressbar">
        <svg className="browser-view__lock" viewBox="0 0 16 16" width="11" height="11" aria-hidden="true">
          <path
            d="M4 7V5a4 4 0 1 1 8 0v2m-9 0h10v7H3V7Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
        <span className="browser-view__url">{addressText}</span>
      </div>

      <div className="browser-view__page">
        {/* key no contêiner de rolagem (não só na imagem): remonta o `div`
            inteiro ao trocar de aba, senão o scrollTop fica "herdado" da
            aba anterior — por isso o LinkedIn parecia abrir desalinhado
            (no meio do print) quando se vinha do Instagram já rolado. */}
        <div key={current.id} className="browser-view__scroll">
          {current.id === "substack" ? (
            <ArticleCover url={current.url} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={current.screenshotSrc} alt={current.screenshotAlt} className="browser-view__screenshot" />
          )}
        </div>
        <a
          className="browser-view__cta"
          href={current.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {current.id === "substack" ? t("Ler no Substack", "Read on Substack") : t("Abrir perfil real", "Open profile")}{" "}
          <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 10L10 2M3 2h7v7" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </a>
      </div>
    </DesktopWindow>
  );
}
