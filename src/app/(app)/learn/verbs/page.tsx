import type { Metadata } from "next";

import { LessonGlyph, LEVEL_COVER, StatusChip, statusLine } from "@/components/learn/verbs/parts";
import { VerbTable } from "@/components/learn/verbs/verb-table";
import { Rabbit } from "@/components/ui/art/rabbit";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { List, ListRow } from "@/components/ui/list-row";
import { PageHeader, SectionTitle } from "@/components/ui/page-header";
import { Mixed } from "@/components/ui/ruby";
import { getDb } from "@/db/client";
import { getSettings } from "@/db/settings";
import { requireSignedIn } from "@/lib/auth/session";
import { LESSONS, lessonStatus, nextLesson, PATH_LEVELS } from "@/lib/learn/verb-lessons";
import { loadVerbProgress } from "@/lib/learn/verb-progress";
import { ROUTES } from "@/lib/planner/day-plan";

export const metadata: Metadata = { title: "Verb forms" };

/**
 * Verb forms (Learn): the path from the three groups to every form up to N3, one lesson at a time,
 * each with where you are with it, the next one up top, and a table to look a verb up. Phone: the
 * levels stacked; laptop: two columns.
 */
export default async function VerbsPage() {
  await requireSignedIn();
  const db = getDb();
  const [{ furigana }, progress] = await Promise.all([getSettings(db), loadVerbProgress(db)]);
  const next = nextLesson(progress);
  const nextStatus = next && lessonStatus(next, progress);

  return (
    <div data-wide className="flex w-full flex-col gap-4 laptop:gap-6">
      <header className="flex flex-col gap-1">
        <BackLink href={ROUTES.learn}>Learn</BackLink>
        <PageHeader title="Verb forms" sub="The three groups first, then one form at a time, N5 to N3" />
      </header>

      {next && nextStatus ? (
        <Card aria-labelledby="next-up" className="relative mt-1.5 flex flex-col gap-3 laptop:mt-0 laptop:p-6">
          <Rabbit pose="reading" size={88} className="absolute -top-1.5 right-3 laptop:top-2 laptop:right-5" />
          <h2 id="next-up" className="m-0 pr-24 text-title font-black">
            {nextStatus.state === "new" ? "Next up" : "Keep going"}
          </h2>
          <div className="flex items-center gap-3 pr-20">
            <LessonGlyph glyph={next.glyph} cover={LEVEL_COVER[next.level]} />
            <div className="flex min-w-0 flex-col">
              <p className="m-0 text-lead font-bold">
                <Mixed text={next.title} /> <span className="font-medium text-ink2">· {next.sub}</span>
              </p>
              <p className="m-0 text-meta text-ink2">
                {next.level} · {statusLine(nextStatus)}
              </p>
            </div>
          </div>
          <Button href={`${ROUTES.verbs}/${next.id}`} size="lg" full iconEnd="arrow-right" className="laptop:self-start laptop:px-8">
            {nextStatus.state === "new" ? "Start" : "Continue"}
          </Button>
        </Card>
      ) : (
        <Card className="flex items-center gap-4">
          <Rabbit pose="cheering" size={72} />
          <p className="m-0 text-body font-bold">Every lesson is solid. Use the mixes to keep them that way.</p>
        </Card>
      )}

      <div className="flex flex-col gap-4 laptop:grid laptop:grid-cols-2 laptop:items-start laptop:gap-5">
        {PATH_LEVELS.map((level) => {
          const lessons = LESSONS.filter((l) => l.level === level);
          const solid = lessons.filter((l) => lessonStatus(l, progress).state === "solid").length;
          return (
            <Card key={level} aria-labelledby={`level-${level}`} className="flex flex-col gap-1">
              <SectionTitle id={`level-${level}`} meta={`${solid} of ${lessons.length} solid`}>
                {level}
              </SectionTitle>
              <List>
                {lessons.map((l) => {
                  const s = lessonStatus(l, progress);
                  return (
                    <ListRow
                      key={l.id}
                      href={`${ROUTES.verbs}/${l.id}`}
                      current={l.id === next?.id}
                      lead={{ node: <LessonGlyph glyph={l.glyph} cover={LEVEL_COVER[l.level]} /> }}
                      title={<Mixed text={l.title} />}
                      chip={s.state === "solid" ? <StatusChip state="solid" /> : undefined}
                      meta={s.state === "practising" ? `${l.sub} · ${s.recentRight} of last ${s.recent} right` : l.sub}
                    />
                  );
                })}
              </List>
            </Card>
          );
        })}
      </div>

      <VerbTable furigana={furigana} />
    </div>
  );
}
