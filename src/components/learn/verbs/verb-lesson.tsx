"use client";

import { useCallback, useEffect, useReducer, useState, useSyncExternalStore } from "react";

import { useInBrowser } from "@/components/cards/loading";
import { WaitingLine } from "@/components/learn/vocab-parts";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { List, ListRow } from "@/components/ui/list-row";
import { SectionTitle } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress";
import { Mixed, Ruby } from "@/components/ui/ruby";
import { Segmented } from "@/components/ui/segmented";
import { SpeakButton } from "@/components/ui/speak-button";
import { Switch } from "@/components/ui/switch";
import { VoiceProvider } from "@/components/ui/voice";
import { buildRun, LESSONS, lessonStatus, pairKey, type Question, RUN_LENGTH, SOLID_OF, type VerbLesson, type VerbProgress } from "@/lib/learn/verb-lessons";
import { getVerbQueue } from "@/lib/learn/verb-queue";
import { type VerbForm, verbById } from "@/lib/learn/verbs";
import { ROUTES } from "@/lib/planner/day-plan";
import { spoken } from "@/lib/voice/spoken";
import type { VoicePrefs } from "@/lib/voice/voices";

import { LessonGlyph, LEVEL_COVER, StatusChip, statusLine } from "./parts";
import { FormPair, FromPicture, GroupsPicture, MixPicture, RowPicture, TeSong } from "./pictures";
import { type Mode, VerbPractice } from "./verb-practice";

/** A card on a laptop, a plain section on a phone (as RF_GrammarLesson vs RF_GrammarLessonWeb). */
const LAPTOP_CARD = "laptop:rounded-card laptop:border-[1.5px] laptop:border-line laptop:bg-surface laptop:px-5.5 laptop:pt-2.5 laptop:pb-4 laptop:shadow-card";

const EXAMPLES = ["書く", "泳ぐ", "話す", "待つ", "読む", "帰る", "食べる", "来る"].map((id) => verbById(id)!);

// Type or Pick, and the tones, kept on this device.
const PREFS_KEY = "michi.verb-prefs.v1";
type Prefs = { mode: Mode; tones: boolean };
const DEFAULT_PREFS: Prefs = { mode: "type", tones: true };
let cachedRaw: string | null | undefined;
let cachedPrefs = DEFAULT_PREFS;

function readPrefs(): Prefs {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(PREFS_KEY);
  } catch {
    return DEFAULT_PREFS;
  }
  if (raw === cachedRaw) return cachedPrefs;
  cachedRaw = raw;
  try {
    const saved = JSON.parse(raw ?? "{}") as Partial<Prefs>;
    cachedPrefs = { mode: saved.mode === "pick" ? "pick" : "type", tones: saved.tones !== false };
  } catch {
    cachedPrefs = DEFAULT_PREFS;
  }
  return cachedPrefs;
}

const onStorage = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

function usePrefs(): [Prefs, (patch: Partial<Prefs>) => void] {
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const prefs = useSyncExternalStore(onStorage, readPrefs, () => DEFAULT_PREFS);
  const set = (patch: Partial<Prefs>) => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ ...prefs, ...patch }));
    } catch {
      // Not kept for next time.
    }
    rerender();
  };
  return [prefs, set];
}

/** "3 answers waiting to save", in the browser only (the queue lives in localStorage). */
function VerbWaiting() {
  return useInBrowser() ? <WaitingLine queue={getVerbQueue()} /> : null;
}

/** A new key for each run. */
let runs = 0;

/**
 * One verb lesson: what the form is for, the rule as a picture (the row shift, the て-form song,
 * た from て, the three groups), examples you can hear, then a short practice. On a laptop the
 * practice card sits beside the rule. The practice itself is full screen, like a review.
 */
export function VerbLessonView({ lesson, progress: initial, furigana, voice }: { lesson: VerbLesson; progress: VerbProgress; furigana: boolean; voice: VoicePrefs }) {
  const [progress, setProgress] = useState(initial);
  const [run, setRun] = useState<{ questions: Question[]; key: number } | null>(null);
  const [prefs, setPrefs] = usePrefs();
  const status = lessonStatus(lesson, progress);
  const next = LESSONS[LESSONS.findIndex((l) => l.id === lesson.id) + 1] ?? null;
  const groups = lesson.asks.includes("group");
  const firstForm = lesson.asks.find((a): a is VerbForm => a !== "group");

  // Answers left waiting on an earlier visit go now.
  useEffect(() => void getVerbQueue().flush(), []);

  const onAnswer = useCallback((q: Question, right: boolean) => {
    const at = new Date().toISOString();
    getVerbQueue().add({ verb: q.verb.id, form: q.ask, right, at });
    setProgress((p) => {
      const key = pairKey(q.verb.id, q.ask);
      const before = p[key] ?? { right: 0, wrong: 0, lastRight: false, lastAt: at };
      return { ...p, [key]: { right: before.right + (right ? 1 : 0), wrong: before.wrong + (right ? 0 : 1), lastRight: right, lastAt: at } };
    });
  }, []);

  const start = () => setRun({ questions: buildRun(lesson, progress), key: ++runs });

  if (run) {
    return (
      <VoiceProvider prefs={voice}>
        <VerbPractice
          key={run.key}
          lesson={lesson}
          run={run.questions}
          mode={prefs.mode}
          tones={prefs.tones}
          furigana={furigana}
          onAnswer={onAnswer}
          onAgain={start}
          onClose={() => {
            setRun(null);
            window.scrollTo(0, 0);
          }}
          next={next}
        />
        <div className="mx-auto mt-3 w-full max-w-160">
          <VerbWaiting />
        </div>
      </VoiceProvider>
    );
  }

  const japaneseTitle = /[ぁ-ん]/.test(lesson.title);
  return (
    <VoiceProvider prefs={voice}>
      <div data-wide className="flex flex-col gap-1.5">
        <BackLink href={ROUTES.verbs}>Verb forms</BackLink>
        <div className="flex flex-col gap-6 laptop:grid laptop:grid-cols-[minmax(0,1fr)_360px] laptop:items-start laptop:gap-9">
          <div className="flex min-w-0 flex-col gap-4 laptop:gap-5">
            <header className="flex flex-col">
              <div className="flex items-center gap-3.5">
                <LessonGlyph glyph={lesson.glyph} cover={LEVEL_COVER[lesson.level]} size="lg" />
                <div className="flex min-w-0 flex-col">
                  <h1 className={`m-0 leading-snug ${japaneseTitle ? "font-ja text-display font-semibold" : "text-headline font-black"}`}>
                    <Mixed text={lesson.title} />
                  </h1>
                  <p className="m-0 text-lead font-bold">{lesson.sub}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Chip cover={LEVEL_COVER[lesson.level]}>{lesson.level}</Chip>
                <StatusChip state={status.state} />
              </div>
              <p className="m-0 mt-3 max-w-[60ch] text-body leading-ja">
                <Mixed text={lesson.use} furigana={furigana} />
              </p>
              {lesson.example && (
                <div className="mt-3 flex items-center gap-3 rounded-btn-lg bg-surface2 px-4 py-2.5">
                  <div className="flex min-w-0 flex-auto flex-col">
                    <p className="m-0 font-ja text-title leading-ja font-semibold">
                      <Ruby text={lesson.example.ja} furigana={furigana} />
                    </p>
                    <p className="m-0 text-meta text-ink2">{lesson.example.en}</p>
                  </div>
                  <SpeakButton variant="icon" text={spoken(lesson.example.ja)} label="Play the example" />
                </div>
              )}
            </header>

            <section aria-labelledby="how" className={LAPTOP_CARD}>
              <SectionTitle id="how">{groups ? "Which group?" : lesson.picture === "mix" ? "The forms in this mix" : "How it's made"}</SectionTitle>
              {lesson.picture === "groups" && <GroupsPicture furigana={furigana} />}
              {lesson.picture === "row" && <RowPicture lesson={lesson} furigana={furigana} />}
              {lesson.picture === "song" && <TeSong furigana={furigana} />}
              {lesson.picture === "from-te" && <FromPicture from="te" form="ta" furigana={furigana} />}
              {lesson.picture === "from-ta" && <FromPicture from="ta" form="tara" furigana={furigana} />}
              {lesson.picture === "mix" && <MixPicture lesson={lesson} furigana={furigana} />}
            </section>

            {lesson.picture === "row" && firstForm && (
              <section aria-labelledby="examples" className={LAPTOP_CARD}>
                <SectionTitle id="examples">More examples</SectionTitle>
                <ul className="m-0 flex list-none flex-col p-0">
                  {EXAMPLES.filter((v) => !v.skip?.includes(firstForm)).map((v) => (
                    <FormPair key={v.id} verb={v} form={firstForm} furigana={furigana} />
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside aria-label="Practice" className="flex flex-col gap-4 laptop:sticky laptop:top-6">
            <Card className="flex flex-col gap-3.5">
              <SectionTitle meta={`${RUN_LENGTH} verbs`}>Practice</SectionTitle>
              <div className="flex flex-col gap-2">
                <p className="m-0 text-meta text-ink2">
                  {status.state === "new" ? "Missed verbs come back until you get them. 9 of your last 10 right makes it solid." : statusLine(status)}
                </p>
                <ProgressBar
                  value={status.recentRight}
                  max={SOLID_OF}
                  ticks
                  tone="good"
                  label={`${status.recentRight} of your last ${SOLID_OF} answers right`}
                />
              </div>
              {!groups && (
                <Segmented
                  label="Answer by"
                  name="verb-mode"
                  value={prefs.mode}
                  onChange={(mode) => setPrefs({ mode })}
                  options={[
                    { value: "type", label: "Type it" },
                    { value: "pick", label: "Pick from 4" },
                  ]}
                />
              )}
              <div className="flex items-center justify-between gap-3">
                <span aria-hidden="true" className="text-meta font-bold">
                  Sounds for right and wrong
                </span>
                <Switch label="Sounds for right and wrong" checked={prefs.tones} onChange={(tones) => setPrefs({ tones })} />
              </div>
              <Button size="lg" full iconEnd="arrow-right" onClick={start}>
                {status.state === "new" ? "Start practice" : "Practise again"}
              </Button>
            </Card>
            <VerbWaiting />
            {next && (
              <List aria-label="Next lesson">
                <ListRow
                  href={`${ROUTES.verbs}/${next.id}`}
                  lead={{ node: <LessonGlyph glyph={next.glyph} cover={LEVEL_COVER[next.level]} /> }}
                  title={
                    <>
                      Next: <Mixed text={next.title} />
                    </>
                  }
                  meta={next.sub}
                />
              </List>
            )}
          </aside>
        </div>
      </div>
    </VoiceProvider>
  );
}
