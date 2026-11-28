"use server";

import { entryColorSchema } from "@/lib/entry-colors";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

import { getDb, initializeDatabase, persistDatabase } from "@/db";
import { recurringItems, recurringItemSkips, transactions } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { recurringInputSchema, type RecurringInput } from "@/lib/recurring-input";
import { resolveItemStatus, type ForecastItem } from "@/lib/forecast";

export type EntryFormMode = "recurring" | "entry";

export type CreateEntryInput = {
  mode: EntryFormMode;
  backgroundColor?: ForecastItem["backgroundColor"];
  name: string;
  type: ForecastItem["type"];
  amount: number;
  amountType?: ForecastItem["amountType"];
  date: string;
  startDate: string;
  recurrence: ForecastItem["recurrence"];
  dueDay?: number;
  status?: ForecastItem["status"];
};

const DEFAULT_ACCOUNT_ID = "default-account";
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export async function updateRecurringSeries(id: string, input: RecurringInput) {
  await requireAuth();
  const values = recurringInputSchema.parse(input);
  if (!id) throw new Error("Select a recurring entry.");
  await initializeDatabase();
  const { db, sqlite } = await getDb();
  const existing = await db.select().from(recurringItems).where(eq(recurringItems.id, id));
  if (!existing.length) throw new Error("This recurring entry no longer exists.");
  await db.update(recurringItems).set({
    ...values,
    dueDay: values.recurrence === "monthly" ? values.dueDay ?? null : null,
    status: resolveItemStatus(values),
  }).where(eq(recurringItems.id, id));
  await persistDatabase(sqlite);
  revalidatePath("/");
}

function actualTransactionId(recurringItemId: string, date: string) {
  return `actual-${recurringItemId}-${date}`;
}

function skipId(recurringItemId: string, date: string) {
  return `${recurringItemId}-${date}`;
}

function parseActualTransactionId(id: string) {
  const match = /^actual-(.*)-(\d{4}-\d{2}-\d{2})$/.exec(id);

  if (!match) {
    return null;
  }

  return {
    recurringItemId: match[1],
    date: match[2],
  };
}

async function skipRecurringOccurrence(recurringItemId: string, date: string) {
  if (!recurringItemId || !datePattern.test(date)) {
    return;
  }

  const { db } = await getDb();

  await db
    .insert(recurringItemSkips)
    .values({
      id: skipId(recurringItemId, date),
      recurringItemId,
      date,
      createdAt: new Date().toISOString().slice(0, 10),
    })
    .onConflictDoNothing();
}

export async function createRecurringItem(item: Omit<ForecastItem, "id"> & { id?: string }) {
  await requireAuth();
  await initializeDatabase();

  const nextId = item.id ?? `${item.name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;
  const status = resolveItemStatus({ amountType: item.amountType ?? "set", status: item.status });
  const { db, sqlite } = await getDb();

  await db.insert(recurringItems).values({
    id: nextId,
    name: item.name,
    backgroundColor: entryColorSchema.parse(item.backgroundColor ?? "none"),
    type: item.type,
    amount: item.amount,
    amountType: item.amountType ?? "set",
    recurrence: item.recurrence,
    dueDay: item.dueDay ?? null,
    startDate: item.startDate,
    status,
    notes: "",
    createdAt: new Date().toISOString().slice(0, 10),
  });

  await persistDatabase(sqlite);
  revalidatePath("/");
}

export async function createTransactionEntry(input: {
  backgroundColor?: ForecastItem["backgroundColor"];
  name: string;
  type: ForecastItem["type"];
  amount: number;
  date: string;
}) {
  await requireAuth();

  try {
    await initializeDatabase();

    const { db, sqlite } = await getDb();
    const nextId = `${input.name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;

    await db.insert(transactions).values({
      id: nextId,
      accountId: DEFAULT_ACCOUNT_ID,
      name: input.name,
      backgroundColor: entryColorSchema.parse(input.backgroundColor ?? "none"),
      amount: input.amount,
      date: input.date,
      type: input.type,
      notes: "",
      createdAt: new Date().toISOString().slice(0, 10),
    });

    await persistDatabase(sqlite);
    revalidatePath("/");
  } catch (error) {
    console.error("Error creating transaction:", error);
    throw error;
  }
}

export async function createEntry(input: CreateEntryInput) {
  await requireAuth();

  if (input.mode === "entry") {
    await createTransactionEntry({
      name: input.name,
      backgroundColor: entryColorSchema.parse(input.backgroundColor ?? "none"),
      type: input.type,
      amount: input.amount,
      date: input.date,
    });
    return;
  }

  await createRecurringItem({
    name: input.name,
    backgroundColor: entryColorSchema.parse(input.backgroundColor ?? "none"),
    type: input.type,
    amount: input.amount,
    amountType: input.amountType ?? "set",
    startDate: input.startDate,
    recurrence: input.recurrence,
    dueDay: input.dueDay,
    status: input.status,
  });
}

export async function getRecurringItems(): Promise<ForecastItem[]> {
  await requireAuth();
  await initializeDatabase();

  const { db } = await getDb();
  const rows = await db.select().from(recurringItems);
  const skips = await db.select().from(recurringItemSkips);
  const skippedDates = new Map<string, string[]>();

  for (const skip of skips) {
    skippedDates.set(skip.recurringItemId, [...(skippedDates.get(skip.recurringItemId) ?? []), skip.date]);
  }

  return rows.map((row) => ({
    id: row.id,
    source: "recurring" as const,
    name: row.name,
    backgroundColor: entryColorSchema.catch("none").parse(row.backgroundColor),
    type: row.type as ForecastItem["type"],
    amount: row.amount,
    amountType: row.amountType as ForecastItem["amountType"],
    recurrence: row.recurrence as ForecastItem["recurrence"],
    dueDay: row.dueDay ?? undefined,
    startDate: row.startDate,
    status: row.status as ForecastItem["status"],
    skippedDates: skippedDates.get(row.id),
  }));
}

export async function getTransactions(): Promise<ForecastItem[]> {
  await requireAuth();
  await initializeDatabase();

  const { db } = await getDb();
  const rows = await db.select().from(transactions);

  return rows.map((row) => ({
    id: row.id,
    source: "transaction" as const,
    name: row.name,
    backgroundColor: entryColorSchema.catch("none").parse(row.backgroundColor),
    type: row.type as ForecastItem["type"],
    amount: row.amount,
    amountType: "set" as const,
    recurrence: "one-time" as const,
    startDate: row.date,
    status: "actual" as const,
  }));
}

export async function getAllItems(): Promise<ForecastItem[]> {
  const recurring = await getRecurringItems();
  const txns = await getTransactions();
  return [...recurring, ...txns];
}

export async function updateForecastEntry(formData: FormData) {
  await requireAuth();
  await initializeDatabase();

  const source = String(formData.get("source") ?? "");
  const id = String(formData.get("id") ?? "");
  const originalDate = String(formData.get("originalDate") ?? "");
  const date = String(formData.get("date") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type") ?? "");
  const amount = Number(formData.get("amount"));
  const backgroundColor = entryColorSchema.parse(formData.get("backgroundColor") ?? "none");

  if (
    !id ||
    !name ||
    !datePattern.test(date) ||
    !datePattern.test(originalDate) ||
    !Number.isFinite(amount) ||
    amount < 0 ||
    (type !== "income" && type !== "expense")
  ) {
    return;
  }

  const { db, sqlite } = await getDb();

  if (source === "transaction") {
    await db
      .update(transactions)
      .set({
        name,
        backgroundColor,
        type,
        amount,
        date,
      })
      .where(eq(transactions.id, id));

    const actualSource = parseActualTransactionId(id);

    if (actualSource) {
      await skipRecurringOccurrence(actualSource.recurringItemId, actualSource.date);
    }
  }

  if (source === "recurring") {
    await skipRecurringOccurrence(id, originalDate);

    await db
      .insert(transactions)
      .values({
        id: actualTransactionId(id, originalDate),
        accountId: DEFAULT_ACCOUNT_ID,
        name,
        backgroundColor,
        amount,
        date,
        type,
        notes: "",
        createdAt: new Date().toISOString().slice(0, 10),
      })
      .onConflictDoUpdate({
        target: transactions.id,
        set: {
          name,
          backgroundColor,
          amount,
          date,
          type,
        },
      });
  }

  await persistDatabase(sqlite);
  revalidatePath("/");
}

export async function deleteForecastEntry(formData: FormData) {
  await requireAuth();
  await initializeDatabase();

  const source = String(formData.get("source") ?? "");
  const id = String(formData.get("id") ?? "");
  const date = String(formData.get("date") ?? "");

  if (!id || !datePattern.test(date)) {
    return;
  }

  const { db, sqlite } = await getDb();

  if (source === "transaction") {
    await db.delete(transactions).where(eq(transactions.id, id));

    const actualSource = parseActualTransactionId(id);

    if (actualSource) {
      await db.delete(recurringItemSkips).where(eq(recurringItemSkips.id, skipId(actualSource.recurringItemId, actualSource.date)));
    }
  }

  if (source === "recurring") {
    await skipRecurringOccurrence(id, date);
  }

  await persistDatabase(sqlite);
  revalidatePath("/");
}

export async function markRecurringItemActual(formData: FormData) {
  await requireAuth();
  await initializeDatabase();

  const id = String(formData.get("id") ?? "");

  if (!id) {
    return;
  }

  const { db, sqlite } = await getDb();
  await db.update(recurringItems).set({ status: "actual" }).where(eq(recurringItems.id, id));
  await persistDatabase(sqlite);
  revalidatePath("/");
}
