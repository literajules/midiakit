"use client";

import { useState } from "react";
import DesktopWindow from "./DesktopWindow";
import "./BrowserView.css";

import { useLanguage } from "@/components/Language";

type ProfileBookmark = {
  label: string;
  url: string;
  badge: { icon: "text"; text: string; background: string } | { icon: "instagram" | "substack"; background: string };
  id: "instagram" | "linkedin" | "substack";
  screenshotSrc: string;
  screenshotAlt: string;
};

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
    screenshotSrc: "/images/desktop/browser/substack-screenshot.webp",
    screenshotAlt: "Jules on Substack — maybe I’ll never quite become",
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
            {tab.badge.icon === "text" ? tab.badge.text : tab.badge.icon === "substack" ? <SubstackGlyph /> : <InstagramGlyph />}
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
        .browser-view__tabs { container-type: inline-size; }
        @container (max-width: 345px) {
          .browser-view__tab { padding: 5px 6px; gap: 4px; font-size: 12px; }
        }
        @container (max-width: 275px) {
          .browser-view__tab:not(.is-active) .browser-view__tab-label { display: none; }
          .browser-view__tab { flex: 1; justify-content: center; }
          .browser-view__tab.is-active { flex: 2; }
        }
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
        <a
          key={current.id}
          className="browser-view__scroll"
          href={current.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t(`Abrir ${current.label} em outra aba`, `Open ${current.label} in a new tab`)}
        >
          <span className={current.id === "substack" ? "browser-view__article" : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.screenshotSrc} alt={current.screenshotAlt} className="browser-view__screenshot" />
          </span>
        </a>
        <span className="browser-view__hint" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12 12 4M4 4h8v8" />
          </svg>
        </span>
      </div>
    </DesktopWindow>
  );
}
