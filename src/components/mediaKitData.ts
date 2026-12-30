// Shared source of truth for the room notes and the editorial media kit.
import type { NoteField } from "@/components/Quarto/NoteModal";
type Translate = (pt: string, en: string) => string;
export const audienceFields = (t: Translate): NoteField[] => [
            { value: t("97,2%", "97.2%"), label: t("público feminino", "women"), description: t("dezembro/26", "December/26") },
            { value: t("73,6%", "73.6%"), label: t("entre 18 e 34 anos", "ages 18–34"), description: t("dezembro/26", "December/26") },
            { value: "42%", label: t("entre 25 e 34 anos", "ages 25–34"), description: t("faixa principal · dez/2026", "top age group · Dec 2026") },
            { value: t("95,6%", "95.6%"), label: t("público no Brasil", "audience in Brazil"), description: t("Portugal: 2,6% · nov/2026", "Portugal: 2.6% · Nov 2026") },
          ];
export const statsFields = (t: Translate): NoteField[] => [
            { value: t("31.059", "31,059"), label: t("seguidores no Instagram", "Instagram followers") },
            { value: t("20,6 mil", "20.6K"), label: t("views por Reel", "views per Reel") },
            { value: t("27,1 mil", "27.1K"), label: t("views por post", "views per post") },
            { value: t("5,8 mil", "5.8K"), label: t("views por Story", "views per Story") },
            { value: t("1,31 mi", "1.31M"), label: t("visualizações", "views"), description: t("16 nov – 15 dez/2026", "Nov 16 – Dec 15, 2026") },
            { value: t("519,8 mil", "519.8K"), label: t("visualizadores", "viewers"), description: t("16 nov – 15 dez/2026", "Nov 16 – Dec 15, 2026") },
          ];
