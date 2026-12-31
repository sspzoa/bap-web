import type { SitePresentation } from "@/shared/types/index";

export interface Campus {
  name: string;
  sites: SitePresentation[];
}

/** Cafeterias that share a campus, in catalog order. A school on its own is its own campus. */
export function groupByCampus(catalog: SitePresentation[], currentSiteId?: string): Campus[] {
  const campuses = new Map<string, Campus>();
  for (const site of catalog) {
    const name = site.campus ?? site.schoolName;
    const campus = campuses.get(name);
    if (campus) campus.sites.push(site);
    else campuses.set(name, { name, sites: [site] });
  }
  const groups = [...campuses.values()];
  if (currentSiteId) {
    const current = groups.findIndex(({ sites }) => sites.some(({ id }) => id === currentSiteId));
    if (current > 0) groups.unshift(...groups.splice(current, 1));
  }
  return groups;
}

/** The last meal's scene. Fixed backgrounds use it because white text reads best on the evening art. */
export function eveningArt(site: SitePresentation): string | undefined {
  return site.meals.at(-1)?.background;
}
