// Shared source of truth for the room notes and the editorial media kit.
import type { NoteField } from "@/components/Quarto/NoteModal";
type Translate = (pt: string, en: string) => string;
export const audienceFields = (t: Translate): NoteField[] => [
            { value: t("97,2%", "97.2%"), label: t("público feminino", "women"), description: t("dezembro/26", "December/26") },
            { value: t("73,6%", "73.6%"), label: t("entre 18 e 34 anos", "ages 18–34"), description: t("dezembro/26", "December/26") },
            { value: "42%", label: t("entre 25 e 34 anos", "ages 25–34"), description: t("faixa principal · dez/2026", "top age group · Dec 2026") },
            { value: t("95,6%", "95.6%"), label: t("público no Brasil", "audience in Brazil"), description: t("Portugal: 2,6% · nov/2026", "Portugal: 2.6% · Nov 2026") },
          ];

export const instagramTotals = (t: Translate) => {
  const period = t("últimos 30 dias · dez/2026", "last 30 days · Dec 2026");

  return {
    followers: { value: t("30.800", "30,800"), label: t("seguidores no Instagram", "Instagram followers") },
    views: { value: t("1,1 mi", "1.1M"), label: t("visualizações", "views"), description: period },
    viewers: { value: t("427.824", "427,824"), label: t("visualizadores", "viewers"), description: period },
  };
};

export const instagramFormatFields = (t: Translate) => {
  const numberFormat = new Intl.NumberFormat(t("pt-BR", "en-US"), { maximumFractionDigits: 1 });

  return [
    { views: 3400, label: t("por Reel", "per Reel"), description: t("mediana de 11 Reels recentes", "median across 11 recent Reels") },
    { views: 4200, label: t("por Story", "per Story"), description: t("mediana de 10 Stories recentes", "median across 10 recent Stories") },
  ].map((field) => ({
    ...field,
    value: numberFormat.format(field.views / 1000) + t(" mil", "K"),
  }));
};

export const statsFields = (t: Translate): NoteField[] => [
  ...Object.values(instagramTotals(t)),
  ...instagramFormatFields(t).map(({ value, label, description }) => ({
    value,
    label: t("visualizações", "views") + " " + label,
    description,
  })),
];
