/**
 * Verb practice on the server: loading the counts and saving answers from the browser's queue.
 * Practice keeps its own counts in `verb_progress` and never touches a card or its review schedule.
 */
import { sql } from "drizzle-orm";
import { z } from "zod";

import type { Db } from "@/db/client";
import { verbProgress } from "@/db/schema";

import { isAsk, pairKey, type VerbProgress } from "./verb-lessons";
import { verbById } from "./verbs";

export async function loadVerbProgress(db: Db): Promise<VerbProgress> {
  const rows = await db.select().from(verbProgress);
  return Object.fromEntries(
    rows.map((r) => [pairKey(r.verb, r.form), { right: r.right, wrong: r.wrong, lastRight: r.lastRight, lastAt: r.lastAt.toISOString() }]),
  );
}

export const VerbResult = z.object({
  verb: z.string().min(1).max(20),
  form: z.string().refine(isAsk, "a form key or group"),
  right: z.boolean(),
  /** When it was answered. */
  at: z.iso.datetime({ offset: true }),
});
export type VerbResult = z.infer<typeof VerbResult>;

export const VerbResultsRequest = z.object({ results: z.array(VerbResult).min(1).max(50) });

/**
 * Adds answers to the counts, in order. The last result follows the latest answer time, so a phone
 * that saves late doesn't overwrite a newer answer from the laptop. Answers for verbs that are no
 * longer in the list are dropped. Returns how many it saved.
 */
export async function saveVerbResults(db: Db, results: VerbResult[]): Promise<number> {
  const kept = results.filter((r) => verbById(r.verb));
  await db.transaction(async (tx) => {
    for (const r of kept) {
      const at = new Date(r.at);
      await tx
        .insert(verbProgress)
        .values({ verb: r.verb, form: r.form, right: r.right ? 1 : 0, wrong: r.right ? 0 : 1, lastRight: r.right, lastAt: at })
        .onConflictDoUpdate({
          target: [verbProgress.verb, verbProgress.form],
          set: {
            right: sql`${verbProgress.right} + excluded.right`,
            wrong: sql`${verbProgress.wrong} + excluded.wrong`,
            lastRight: sql`case when excluded.last_at >= ${verbProgress.lastAt} then excluded.last_right else ${verbProgress.lastRight} end`,
            lastAt: sql`greatest(excluded.last_at, ${verbProgress.lastAt})`,
          },
        });
    }
  });
  return kept.length;
}
