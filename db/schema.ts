import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type", { enum: ["checking", "savings", "credit"] }).notNull(),
  currentBalance: real("current_balance").notNull().default(0),
  notes: text("notes"),
  createdAt: text("created_at").notNull().default("2026-01-01"),
});

export const transactions = sqliteTable("transactions", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  name: text("name").notNull(),
  amount: real("amount").notNull(),
  date: text("date").notNull(),
  type: text("type", { enum: ["income", "expense"] }).notNull(),
  notes: text("notes"),
  backgroundColor: text("background_color").notNull().default("none"),
  createdAt: text("created_at").notNull().default("2026-01-01"),
});

export const recurringItems = sqliteTable("recurring_items", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type", { enum: ["income", "expense"] }).notNull(),
  amount: real("amount").notNull(),
  amountType: text("amount_type", { enum: ["set", "variable"] }).notNull().default("set"),
  recurrence: text("recurrence", { enum: ["weekly", "biweekly", "monthly", "one-time"] }).notNull(),
  dueDay: integer("due_day"),
  startDate: text("start_date").notNull(),
  status: text("status", { enum: ["estimated", "actual"] }).notNull().default("estimated"),
  backgroundColor: text("background_color").notNull().default("none"),
  notes: text("notes"),
  createdAt: text("created_at").notNull().default("2026-01-01"),
});

export const recurringItemSkips = sqliteTable("recurring_item_skips", {
  id: text("id").primaryKey(),
  recurringItemId: text("recurring_item_id").notNull(),
  date: text("date").notNull(),
  createdAt: text("created_at").notNull().default("2026-01-01"),
});

export const forecastSnapshots = sqliteTable("forecast_snapshots", {
  id: text("id").primaryKey(),
  snapshotDate: text("snapshot_date").notNull(),
  closingBalance: real("closing_balance").notNull(),
  summary: text("summary").notNull(),
  createdAt: text("created_at").notNull().default("2026-01-01"),
});
