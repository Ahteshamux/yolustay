import type { IconName } from "@/components/Icon";

/**
 * "Why guests pick this one" on an apartment page: four short reasons, in the
 * owner's words, taken from what is true of that apartment.
 *
 * Kept in code for now rather than in the database, so the theme could be
 * built without a migration on the live database. An apartment with no entry
 * here simply does not show the section. Move to an admin field when the
 * owner wants to edit these without a deploy.
 */
export type Highlight = { icon: IconName; title: string; body: string };

export const APARTMENT_HIGHLIGHTS: Record<string, Highlight[]> = {
  "penta-square-1bhk-terracotta": [
    {
      icon: "homeBulk",
      title: "The light, quiet one",
      body: "Cream walls, oak and linen, with one terracotta sofa for colour.",
    },
    {
      icon: "buildingBulk",
      title: "Upper residential floor",
      body: "Away from the mall traffic, with reception and lift access.",
    },
    {
      icon: "chatBulk",
      title: "Replies within five minutes",
      body: "Ask anything and book on WhatsApp, no forms to fill.",
    },
    {
      icon: "shieldCheckBulk",
      title: "Daily housekeeping",
      body: "Fresh towels and a tidy apartment every day of your stay.",
    },
  ],
};
