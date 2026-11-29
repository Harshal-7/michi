/**
 * Verb practice answers on their way to /api/verbs (src/lib/answer-queue.ts). Browser only.
 */
import { AnswerQueue } from "@/lib/answer-queue";

import type { VerbResult } from "./verb-progress";

let queue: AnswerQueue<VerbResult> | null = null;

export function getVerbQueue(): AnswerQueue<VerbResult> {
  queue ??= new AnswerQueue<VerbResult>("michi.verb-queue.v1", "/api/verbs");
  return queue;
}
