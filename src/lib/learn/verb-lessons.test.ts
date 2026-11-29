import { describe, expect, it } from "vitest";

import { buildRun, lessonById, lessonQuestions, LESSONS, lessonStatus, nextLesson, pairKey, type VerbProgress } from "./verb-lessons";

/** A steady "random" for repeatable runs. */
function seeded(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const at = (n: number) => new Date(Date.UTC(2026, 10, 29, 0, n)).toISOString();

describe("the verb path", () => {
  it("starts with the groups, then ます, ない, て, た, and every lesson has questions", () => {
    expect(LESSONS.slice(0, 5).map((l) => l.id)).toEqual(["groups", "masu", "nai", "te", "ta"]);
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    for (const l of LESSONS) expect(lessonQuestions(l).length, l.id).toBeGreaterThanOrEqual(10);
  });

  it("keeps N5 lessons to N5 verbs", () => {
    for (const q of lessonQuestions(lessonById("nai")!)) expect(q.verb.level).toBe("N5");
  });

  it("builds a run of 10 with no verb twice, missed ones first", () => {
    const lesson = lessonById("nai")!;
    const run = buildRun(lesson, {}, seeded());
    expect(run).toHaveLength(10);
    expect(new Set(run.map((q) => q.verb.id)).size).toBe(10);

    const progress: VerbProgress = { [pairKey("書く", "nai")]: { right: 0, wrong: 1, lastRight: false, lastAt: at(1) } };
    for (let seed = 1; seed < 20; seed++) {
      expect(buildRun(lesson, progress, seeded(seed)).some((q) => q.verb.id === "書く" && q.ask === "nai")).toBe(true);
    }
  });

  it("calls a lesson solid at 9 of the last 10 right", () => {
    const lesson = lessonById("te")!;
    const qs = lessonQuestions(lesson);
    const progress = (rights: boolean[]): VerbProgress =>
      Object.fromEntries(rights.map((r, i) => [pairKey(qs[i].verb.id, qs[i].ask), { right: r ? 1 : 0, wrong: r ? 0 : 1, lastRight: r, lastAt: at(i) }]));
    expect(lessonStatus(lesson, {}).state).toBe("new");
    expect(lessonStatus(lesson, progress([true, true, true])).state).toBe("practising");
    expect(lessonStatus(lesson, progress([false, ...Array(9).fill(true)])).state).toBe("solid");
    expect(lessonStatus(lesson, progress([...Array(8).fill(true), false, false])).state).toBe("practising");
  });

  it("suggests the first lesson that isn't solid", () => {
    expect(nextLesson({})?.id).toBe("groups");
  });
});
