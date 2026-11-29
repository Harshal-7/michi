import { sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { Db } from "@/db/client";
import { verbProgress } from "@/db/schema";
import { createTestDb } from "@/db/test/test-db";

const state = vi.hoisted(() => ({ db: null as unknown as Db, signedIn: true }));
vi.mock(import("@/db/client"), async (importOriginal) => ({ ...(await importOriginal()), getDb: () => state.db }));
vi.mock("@/lib/auth/session", () => ({
  currentSession: async () => (state.signedIn ? { device: "phone" } : null),
  unauthorized: () => Response.json({ error: "Sign in first." }, { status: 401 }),
}));

const { loadVerbProgress, saveVerbResults } = await import("./verb-progress");
const { POST } = await import("@/app/api/verbs/route");

let drop: () => Promise<void>;
beforeAll(async () => ({ db: state.db, drop } = await createTestDb()));
afterAll(() => drop?.());
beforeEach(async () => {
  state.signedIn = true;
  await state.db.execute(sql`truncate verb_progress`);
});

const at = (minute: number) => new Date(Date.UTC(2026, 10, 29, 10, minute)).toISOString();
const post = (body: unknown) => POST(new Request("http://x/api/verbs", { method: "POST", body: JSON.stringify(body) }));

describe("verb practice progress", () => {
  it("adds up answers and keeps the latest one as the last", async () => {
    await saveVerbResults(state.db, [
      { verb: "書く", form: "nai", right: false, at: at(1) },
      { verb: "書く", form: "nai", right: true, at: at(3) },
      // Saved late from another device, but answered earlier: counts, doesn't become the last.
      { verb: "書く", form: "nai", right: false, at: at(2) },
      { verb: "書く", form: "group", right: true, at: at(4) },
    ]);
    const progress = await loadVerbProgress(state.db);
    expect(progress["書く|nai"]).toEqual({ right: 1, wrong: 2, lastRight: true, lastAt: at(3) });
    expect(progress["書く|group"]).toMatchObject({ right: 1, wrong: 0, lastRight: true });
  });

  it("drops answers for verbs it doesn't know", async () => {
    expect(await saveVerbResults(state.db, [{ verb: "飛ぶ", form: "nai", right: true, at: at(1) }])).toBe(0);
    expect(await state.db.select().from(verbProgress)).toEqual([]);
  });

  it("saves through the API when signed in, and checks what it's sent", async () => {
    const ok = await post({ results: [{ verb: "食べる", form: "te", right: true, at: at(1) }] });
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ saved: 1 });
    expect((await post({ results: [{ verb: "食べる", form: "nope", right: true, at: at(1) }] })).status).toBe(400);
    expect((await post({ results: [] })).status).toBe(400);
    state.signedIn = false;
    expect((await post({ results: [{ verb: "食べる", form: "te", right: true, at: at(1) }] })).status).toBe(401);
  });
});
