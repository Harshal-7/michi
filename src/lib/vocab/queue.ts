/**
 * Typed vocabulary answers on their way to /api/vocab (src/lib/answer-queue.ts). Browser only.
 */
import { AnswerQueue } from "@/lib/answer-queue";

import type { VocabResult } from "./words";

let queue: AnswerQueue<VocabResult> | null = null;

export function getVocabQueue(): AnswerQueue<VocabResult> {
  queue ??= new AnswerQueue<VocabResult>("michi.vocab-queue.v1", "/api/vocab");
  return queue;
}
