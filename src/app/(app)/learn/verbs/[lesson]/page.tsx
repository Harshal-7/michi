import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { VerbLessonView } from "@/components/learn/verbs/verb-lesson";
import { getDb } from "@/db/client";
import { getSettings } from "@/db/settings";
import { requireSignedIn } from "@/lib/auth/session";
import { lessonById } from "@/lib/learn/verb-lessons";
import { loadVerbProgress } from "@/lib/learn/verb-progress";

export const metadata: Metadata = { title: "Verb forms" };

/** One verb lesson: the rule as a picture, examples, and a short practice (`/learn/verbs/nai`). */
export default async function VerbLessonPage({ params }: PageProps<"/learn/verbs/[lesson]">) {
  await requireSignedIn();
  const lesson = lessonById((await params).lesson);
  if (!lesson) notFound();
  const db = getDb();
  const [settings, progress] = await Promise.all([getSettings(db), loadVerbProgress(db)]);
  return <VerbLessonView key={lesson.id} lesson={lesson} progress={progress} furigana={settings.furigana} voice={settings.voice} />;
}
