import * as z from "zod/mini";
import { isSiteId } from "@/shared/lib/sitePreference";

// Derive UI types from the API payloads we actually accept at the network boundary.
const nonEmpty = z.string().check(z.regex(/\S/));
const nullableString = z.nullable(z.string());

const mealSlot = z.object({
  id: nonEmpty,
  title: nonEmpty,
  operatingHours: nullableString,
  icon: nonEmpty,
  background: nonEmpty,
  activeUntilHour: z.int().check(z.minimum(0), z.maximum(24)),
});

export const siteSchema = z
  .object({
    id: nonEmpty,
    name: nonEmpty,
    schoolName: nonEmpty,
    campus: z.optional(nonEmpty),
    basePath: nonEmpty,
    webPath: z.optional(z.string().check(z.regex(/^(?:\/[a-zA-Z0-9_-]+)+$/))),
    seoTitle: z.optional(nonEmpty),
    description: z.string(),
    keywords: z.array(z.string()),
    googleSiteVerification: z.optional(z.string()),
    features: z.object({ foodSearch: z.boolean() }),
    meals: z.array(mealSlot).check(z.minLength(1)),
  })
  .check(
    z.refine((site) => isSiteId(site.id) && site.basePath === `/${site.id}`),
    z.refine((site) => new Set(site.meals.map((slot) => slot.id)).size === site.meals.length),
  );

const group = z.object({
  id: z.string(),
  label: nullableString,
  price: nullableString,
  items: z.array(z.string()),
});

const meal = z.object({
  id: nonEmpty,
  title: z.string(),
  operatingHours: nullableString,
  kcal: z.nullable(z.number()),
  image: nullableString,
  groups: z.array(group),
});

export const mealResponseSchema = z.object({
  date: z.iso.date(),
  data: z.object({ meals: z.array(meal) }),
});

export const searchResponseSchema = z.object({
  foodName: nonEmpty,
  image: nonEmpty,
  date: z.iso.date(),
  mealType: nonEmpty,
  matchedMenu: z.optional(z.string()),
  section: z.optional(z.enum(["regular", "simple", "plus"])),
});

export type MealSlotMeta = z.infer<typeof mealSlot>;
export type SitePresentation = z.infer<typeof siteSchema>;
export type PublicMenuGroup = z.infer<typeof group>;
export type PublicMeal = z.infer<typeof meal>;
export type PublicDayMenu = z.infer<typeof mealResponseSchema>["data"];
export type MealSearchResponse = z.infer<typeof searchResponseSchema>;
export type MealFetchResult =
  | { data: PublicDayMenu; error: null; isError: false }
  | { data: null; error: string | null; isError: true };
