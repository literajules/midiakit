import { visibleProjects } from "./projects";

export type BrandLogoDef = { id: string; name: string; logoSrc: string; projectId?: string };

// Keep the original desktop order and include all new projects automatically.
const originalOrder = ["maracugina", "vinko", "oui-paris", "fluency"];
const rank = (id: string) => originalOrder.includes(id) ? originalOrder.indexOf(id) : originalOrder.length;

export const BRAND_LOGOS: BrandLogoDef[] = visibleProjects
  .flatMap(({ id, brand, imageUrl }) =>
    brand && imageUrl ? [{ id, name: brand, logoSrc: imageUrl, projectId: id }] : []
  )
  .sort((a, b) => rank(a.id) - rank(b.id));
