import { z } from "zod";

export const entryColors = ["none", "blue", "green", "amber", "rose", "purple", "teal"] as const;
export const entryColorSchema = z.enum(entryColors);
export type EntryColor = z.infer<typeof entryColorSchema>;

export const entryColorLabels: Record<EntryColor, string> = {
  none: "None", blue: "Blue", green: "Green", amber: "Amber",
  rose: "Rose", purple: "Purple", teal: "Teal",
};
