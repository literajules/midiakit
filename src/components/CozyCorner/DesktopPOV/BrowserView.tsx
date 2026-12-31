"use client";

import { useState } from "react";
import DesktopWindow from "./DesktopWindow";
import "./BrowserView.css";

import { useLanguage } from "@/components/Language";

type ProfileBookmark = {
  label: string;
  url: string;
  badge: { icon: "text"; text: string; background: string } | { icon: "instagram" | "substack" | "pinterest"; background: string };
  id: "instagram" | "linkedin" | "substack" | "pinterest";
  profileName?: string;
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
  {
    id: "pinterest",
    label: "Pinterest",
    profileName: "Pinterest · @literajules",
    url: "https://br.pinterest.com/literajules/",
    screenshotSrc: "/images/desktop/browser/pinterest-screenshot.webp",
    screenshotAlt: "Pinterest · @literajules, 9,3 mil seguidores",
    badge: { icon: "pinterest", background: "#e60023" },
  },
];

function PinterestGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
      <path fill="white" d="M12 0a12 12 0 0 0-4.372 23.176c-.105-.949-.2-2.403.042-3.439.218-.936 1.407-5.965 1.407-5.965s-.359-.719-.359-1.781c0-1.668.967-2.913 2.171-2.913 1.024 0 1.518.769 1.518 1.69 0 1.03-.655 2.568-.994 3.994-.282 1.193.598 2.166 1.775 2.166 2.129 0 3.766-2.245 3.766-5.486 0-2.868-2.061-4.873-5.005-4.873-3.409 0-5.41 2.558-5.41 5.201 0 1.03.396 2.133.892 2.734a.359.359 0 0 1 .083.344c-.091.378-.293 1.193-.333 1.36-.052.219-.174.265-.401.159-1.497-.697-2.433-2.888-2.433-4.649 0-3.785 2.75-7.26 7.929-7.26 4.163 0 7.4 2.966 7.4 6.931 0 4.137-2.608 7.466-6.228 7.466-1.216 0-2.36-.632-2.751-1.379l-.748 2.847c-.271 1.04-1.003 2.345-1.492 3.14A12 12 0 1 0 12 0Z" />
    </svg>
  );
}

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
          aria-label={tab.profileName ?? tab.label}
          aria-selected={activeId === tab.id}
          className={`browser-view__tab${activeId === tab.id ? " is-active" : ""}`}
          onClick={() => setActiveId(tab.id)}
        >
          <span className="browser-view__tab-icon" aria-hidden="true" style={{ background: tab.badge.background }}>
            {tab.badge.icon === "text" && tab.badge.text}
            {tab.badge.icon === "substack" && <SubstackGlyph />}
            {tab.badge.icon === "instagram" && <InstagramGlyph />}
            {tab.badge.icon === "pinterest" && <PinterestGlyph />}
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
        @container (max-width: 430px) {
          .browser-view__tab { padding: 5px 6px; gap: 4px; font-size: 12px; }
        }
        @container (max-width: 312px) {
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
        <span className="browser-view__url" title={current.profileName ? addressText : undefined}>{current.profileName ?? addressText}</span>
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
          <span className={current.id === "substack" ? "browser-view__article" : current.id === "pinterest" ? "browser-view__pinterest" : undefined}>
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
