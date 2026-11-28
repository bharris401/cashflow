import { entryColorSchema } from "./entry-colors";
import { z } from "zod";

export const recurringInputSchema = z.object({
  backgroundColor: entryColorSchema.default("none"),
  name: z.string().trim().min(1, "Enter a name."),
  type: z.enum(["income", "expense"]),
  amount: z.number().finite().min(0),
  amountType: z.enum(["set", "variable"]),
  startDate: z.iso.date(),
  recurrence: z.enum(["monthly", "biweekly", "weekly", "one-time"]),
  dueDay: z.number().int().min(1).max(31).optional(),
  status: z.enum(["actual", "estimated"]).optional(),
});

export type RecurringInput = z.input<typeof recurringInputSchema>;
