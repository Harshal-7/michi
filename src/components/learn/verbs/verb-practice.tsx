"use client";

import { toPlain } from "@content/schema";
import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { bind, unbind } from "wanakana";

import { playTone, wakeTones } from "@/components/games/tones";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { DoneScreen } from "@/components/ui/done-screen";
import { AnswerInput } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Mixed, Ruby } from "@/components/ui/ruby";
import { SessionHeader } from "@/components/ui/session-header";
import { SpeakButton } from "@/components/ui/speak-button";
import { StatGrid, StatTile } from "@/components/ui/stat";
import { answer as answerTurn, currentCard, type GameState, isFinished, isRetry, startGame } from "@/lib/games/turns";
import { checkForm, choices, formName, GROUPS, groupWhy, steps } from "@/lib/learn/verb-check";
import type { Question, VerbLesson } from "@/lib/learn/verb-lessons";
import { conjugate, FORM_SPECS, reading } from "@/lib/learn/verbs";

import { Steps } from "./parts";

export type Mode = "type" | "pick";

/** One checked answer on screen. */
type Shown = {
  right: boolean;
  near: boolean;
  /** What was typed or picked ("" for Show me). */
  given: string;
  why: string | null;
  /** Pick mode: the option tapped. */
  pick: number | null;
};

type Props = {
  lesson: VerbLesson;
  run: Question[];
  mode: Mode;
  furigana: boolean;
  tones: boolean;
  /** A first answer to a question in this run (retries aren't saved). */
  onAnswer: (q: Question, right: boolean) => void;
  onAgain: () => void;
  onClose: () => void;
  /** The next lesson on the path, for the done screen. */
  next: VerbLesson | null;
};

const ANSWER_ID = "verb-answer";


/**
 * A practice run (built from RF_VocabSession and RF_PlayKanaInPlay): the verb big on a plain card,
 * which form to make, then type it (romaji turns into kana) or pick from four. A miss shows why it's
 * wrong and how the form is made, and the verb comes back a few questions later; only first tries
 * count. Enter checks and goes on, 1–4 pick, Esc stops.
 */
export function VerbPractice({ lesson, run, mode, furigana, tones, onAnswer, onAgain, onClose, next }: Props) {
  const [state, setState] = useState<GameState>(() => startGame(run.length));
  const [shown, setShown] = useState<Shown | null>(null);
  const [done, setDone] = useState(false);
  const [recent, setRecent] = useState<{ key: string; label: string; right: boolean }[]>([]);
  const input = useRef<HTMLInputElement>(null);

  const index = currentCard(state);
  const q = index === null ? null : run[index];
  const groups = q?.ask === "group";
  const typing = mode === "type" && !groups;
  const retry = isRetry(state);
  const options = useMemo(() => (q && !groups ? choices(q.verb, q.ask as Exclude<typeof q.ask, "group">) : null), [q, groups]);

  useEffect(() => {
    if (tones) wakeTones();
  }, [tones]);

  // Romaji turns into kana as you type (wanakana); a Japanese keyboard works as it is.
  useEffect(() => {
    const el = input.current;
    if (!typing || !el) return;
    bind(el, { IMEMode: true });
    return () => unbind(el);
  }, [typing, done]);

  // A new question: an empty box, ready to type (the box keeps focus, so Enter goes on after an answer).
  useEffect(() => {
    if (shown || !input.current) return;
    input.current.value = "";
    input.current.focus({ preventScroll: true });
  }, [index, state, shown]);

  const finish = useCallback(() => {
    if (tones) playTone("done");
    setDone(true);
  }, [tones]);

  const goOn = useCallback(() => {
    if (!shown) return;
    const after = answerTurn(state, { right: shown.right, ms: 0, given: shown.given });
    setShown(null);
    if (isFinished(after)) {
      setState(after);
      finish();
    } else setState(after);
  }, [shown, state, finish]);

  const record = useCallback(
    (s: Shown) => {
      if (!q || shown) return;
      setShown(s);
      // After Show me too, so Enter goes on.
      input.current?.focus({ preventScroll: true });
      if (tones) playTone(s.right ? "right" : "miss");
      if (!retry) {
        onAnswer(q, s.right);
        setRecent((r) => [{ key: `${q.verb.id}-${q.ask}-${r.length}`, label: q.verb.base || q.verb.ending.slice(0, 1), right: s.right }, ...r].slice(0, 5));
      }
    },
    [q, shown, tones, retry, onAnswer],
  );

  const submitTyped = (e?: FormEvent) => {
    e?.preventDefault();
    if (shown) return goOn();
    if (!q || groups) return;
    const typed = input.current?.value ?? "";
    if (!typed.trim()) return;
    const c = checkForm(q.verb, q.ask as Exclude<typeof q.ask, "group">, typed);
    if (input.current) input.current.value = c.typed;
    record({ right: c.right, near: c.near, given: c.typed, why: c.why, pick: null });
  };

  const pickOption = useCallback(
    (i: number) => {
      if (!q || shown) return;
      if (groups) {
        const g = GROUPS[i];
        if (!g) return;
        record({ right: g === q.verb.group, near: false, given: `group ${g}`, why: null, pick: i });
        return;
      }
      if (!options?.options[i]) return;
      const given = options.options[i];
      const c = checkForm(q.verb, q.ask as Exclude<typeof q.ask, "group">, toPlain(given));
      record({ right: i === options.answer, near: c.near, given: toPlain(given), why: c.why, pick: i });
    },
    [q, shown, groups, options, record],
  );

  const showMe = () => record({ right: false, near: false, given: "", why: null, pick: null });

  // Keys: Esc stops; 1–4 pick (Pick mode and groups); Enter goes on after an answer (outside the box).
  useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.key === "Escape") {
        e.preventDefault();
        finish();
        return;
      }
      if (typing) return;
      if (e.key === "Enter" && shown && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        goOn();
      } else if (/^[1-4]$/.test(e.key) && !shown) pickOption(Number(e.key) - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, typing, shown, pickOption, finish, goOn]);

  if (done || !q) return <Summary lesson={lesson} run={run} state={state} furigana={furigana} onAgain={onAgain} onClose={onClose} next={next} />;

  // The count includes an answer still on screen, if it was right.
  const cleared = run.length - state.queue.length + (shown?.right ? 1 : 0);
  const dictionary = conjugate(q.verb, "dictionary");
  const answerText = groups ? `group ${q.verb.group}` : conjugate(q.verb, q.ask as Exclude<typeof q.ask, "group">);
  const prompt = groups ? "Which group?" : `Make the ${formName(q.ask as Exclude<typeof q.ask, "group">)}`;
  const meaning = groups ? "1, 2 or 3" : FORM_SPECS[q.ask as Exclude<typeof q.ask, "group">].name;

  return (
    <div className="mx-auto flex w-full max-w-160 flex-col gap-4">
      <SessionHeader
        title={
          <>
            Verb forms · <Mixed text={lesson.title} />
          </>
        }
        count={`${cleared} / ${run.length}`}
        close={{ label: "Stop and see how it went", onClick: finish }}
        progress={{ value: cleared, max: run.length, label: `${cleared} of ${run.length} done` }}
      />

      <section
        aria-label="The verb"
        className={`relative mt-1 flex min-h-64 flex-col items-center justify-center gap-3 rounded-sheet border-[1.5px] border-line bg-surface px-5 pt-12 pb-6 text-center shadow-card transition-shadow duration-120 ${
          shown ? (shown.right ? "ring-3 ring-good" : "ring-3 ring-again") : ""
        }`}
      >
        <div className="absolute top-4 right-4 left-5 flex items-center justify-between gap-2">
          <span className="text-meta font-bold text-ink2">
            {q.verb.meaning}
            {retry ? " · again" : ""}
          </span>
          {shown && !groups && <Chip cover={q.verb.group === 1 ? "blue" : q.verb.group === 2 ? "mint" : "lilac"}>group {q.verb.group}</Chip>}
        </div>
        <p className="m-0 font-ja text-display leading-snug font-semibold">
          <Ruby text={dictionary} furigana={furigana} />
        </p>
        <p className="m-0 flex flex-wrap items-center justify-center gap-2 text-body font-bold">
          <span>
            <Mixed text={prompt} />
          </span>
          <span className="text-meta font-medium text-ink2">({meaning})</span>
        </p>
        <SpeakButton variant="round-sm" text={reading(q.verb, "dictionary")} label={`Play ${toPlain(dictionary)}`} />
      </section>

      {typing ? (
        <form onSubmit={submitTyped} className="flex flex-col gap-2">
          <label htmlFor={ANSWER_ID} className="text-meta font-bold">
            Type it: kana, kanji or romaji
          </label>
          <AnswerInput
            ref={input}
            id={ANSWER_ID}
            type="text"
            lang="ja"
            ja
            state={!shown ? "idle" : shown.right ? "right" : "wrong"}
            readOnly={!!shown}
            autoComplete="off"
            enterKeyHint={shown ? "next" : "done"}
            aria-describedby="verb-result"
          />
          {!shown && (
            <Button type="submit" size="lg" full className="mt-1">
              Check
            </Button>
          )}
        </form>
      ) : (
        <div role="group" aria-label={groups ? "Pick the group" : "Pick the form"} className={`grid gap-2.5 ${groups ? "grid-cols-3" : "grid-cols-2"}`}>
          {(groups ? GROUPS.map((g) => `group ${g}`) : options!.options).map((o, i) => {
            const isRight = groups ? GROUPS[i] === q.verb.group : i === options!.answer;
            const picked = shown?.pick === i;
            const mark = shown && isRight ? "right" : picked && !isRight ? "wrong" : null;
            const style =
              mark === "right" ? "border-2 border-good ring-3 ring-good/30" : mark === "wrong" ? "border-2 border-again ring-3 ring-again/30" : "border-[1.5px] border-line-strong shadow-card";
            return (
              <button
                key={o}
                type="button"
                aria-keyshortcuts={String(i + 1)}
                disabled={shown !== null}
                onClick={() => pickOption(i)}
                className={`relative flex min-h-20 items-center justify-center rounded-card bg-surface px-3 pt-4 pb-3 text-ink hover:bg-surface2 ${style}`}
              >
                <span className="absolute top-2 left-3.5 text-meta font-bold text-ink2">{i + 1}</span>
                {groups ? (
                  <span className="text-title font-black">{o}</span>
                ) : (
                  <Ruby text={o} furigana={furigana} className="font-ja text-title leading-ja font-semibold" />
                )}
                {mark && (
                  <span
                    role="img"
                    aria-label={mark === "right" ? "the answer" : "your pick"}
                    className={`absolute top-2.5 right-3 grid size-6 place-items-center rounded-full text-page ${mark === "right" ? "bg-good" : "bg-again"}`}
                  >
                    <Icon name={mark === "right" ? "check" : "close"} size={16} stroke={2.6} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div id="verb-result" aria-live="polite">
        {shown && (
          <div
            role={shown.right ? "status" : "alert"}
            className={`flex flex-col gap-2 rounded-btn-lg border-2 px-4 py-3 text-on-cover [&_rt]:text-on-cover2 ${shown.right ? "border-good bg-good-soft" : "border-again bg-again-soft"}`}
          >
            <p className="m-0 flex items-center gap-1.5 text-body font-black">
              <Icon name={shown.right ? "check" : "close"} size={20} stroke={2.4} />
              {shown.right ? (
                "Right"
              ) : (
                <span className="flex flex-wrap items-baseline gap-x-1.5">
                  {shown.near ? "Close." : !shown.given ? "Here it is:" : "Not quite. It's"}
                  {groups ? <span>group {q.verb.group}</span> : <Ruby text={answerText} furigana={furigana} className="font-ja text-title leading-ja" />}
                </span>
              )}
            </p>
            {!shown.right && shown.given && (
              <p className="m-0 text-meta text-on-cover2">
                You {typing ? "typed" : "picked"} <span lang={groups ? undefined : "ja"}>{shown.given}</span>.{" "}
                {shown.why && <Mixed text={shown.why} furigana={furigana} />}
              </p>
            )}
            {groups ? (
              <p className="m-0 text-meta text-on-cover2">
                <Mixed text={groupWhy(q.verb)} furigana={furigana} />
              </p>
            ) : (
              <Steps steps={steps(q.verb, q.ask as Exclude<typeof q.ask, "group">)} furigana={furigana} onCover />
            )}
            {q.verb.note && (
              <p className="m-0 text-meta text-on-cover2">
                <Mixed text={`${conjugate(q.verb, "dictionary")}: ${q.verb.note}.`} furigana={furigana} />
              </p>
            )}
            {!shown.right && <p className="m-0 text-meta text-on-cover2">It comes back in a few verbs.</p>}
            <div className="flex items-center justify-between gap-2">
              {!groups && <SpeakButton variant="pill" text={reading(q.verb, q.ask as Exclude<typeof q.ask, "group">)} label={`Play ${toPlain(answerText)}`}>Hear it</SpeakButton>}
              <Button variant="secondary" onClick={goOn} aria-keyshortcuts="Enter" iconEnd="arrow-right" className="ml-auto">
                {state.queue.length === 1 && shown.right ? "Finish" : "Next"}
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2.5">
        <div aria-label="Last few answers" className="flex items-center gap-1.5">
          {recent.map((r) => (
            <span
              key={r.key}
              role="img"
              aria-label={r.right ? "right" : "missed"}
              className={`grid size-9 place-items-center rounded-full border-2 bg-surface ${r.right ? "border-good text-good" : "border-again text-again"}`}
            >
              <span lang="ja" aria-hidden="true" className="font-ja text-body leading-none">
                {r.label}
              </span>
            </span>
          ))}
        </div>
        {!shown && (
          <Button variant="secondary" size="sm" onClick={showMe}>
            Show me
          </Button>
        )}
      </div>
      <p className="m-0 text-center text-meta text-ink2 max-laptop:hidden">
        {typing ? "Enter checks · Enter again goes on · Esc stops" : "Keys 1 to 4 pick · Enter goes on · Esc stops"}
      </p>
    </div>
  );
}

function Summary({
  lesson,
  run,
  state,
  furigana,
  onAgain,
  onClose,
  next,
}: {
  lesson: VerbLesson;
  run: Question[];
  state: GameState;
  furigana: boolean;
  onAgain: () => void;
  onClose: () => void;
  next: VerbLesson | null;
}) {
  const answered = state.first.filter((f) => f !== null).length;
  const right = state.first.filter((f) => f?.right).length;
  const missed = run.filter((_, i) => state.first[i] && !state.first[i]!.right);
  const perfect = answered === run.length && right === run.length;
  return (
    <div className="mx-auto flex w-full max-w-160 flex-col gap-2">
      <SessionHeader
        title={
          <>
            Verb forms · <Mixed text={lesson.title} />
          </>
        }
        close={{ label: "Back to the lesson", onClick: onClose }}
      />
      <DoneScreen
        hanamaru={perfect}
        title={answered === 0 ? "Nothing answered" : perfect ? "All right first time" : `${right} of ${answered} right first time`}
        stats={
          <StatGrid cols={3}>
            <StatTile value={right} label="right first time" tone="good" size="lg" />
            <StatTile value={missed.length} label="missed" tone="again" size="lg" />
            <StatTile value={run.length - answered} label="not reached" size="lg" />
          </StatGrid>
        }
        actions={
          <>
            <Button size="lg" full onClick={onAgain}>
              Practise again
            </Button>
            {next && (
              <Button variant="secondary" size="lg" full href={`/learn/verbs/${next.id}`} iconEnd="arrow-right">
                Next: <Mixed text={next.title} />
              </Button>
            )}
            <Button variant="text" full onClick={onClose}>
              Back to the lesson
            </Button>
          </>
        }
      >
        Practice keeps its own counts. It doesn&apos;t change your reviews.
      </DoneScreen>
      {missed.length > 0 && (
        <section aria-labelledby="verbs-missed" className="flex flex-col gap-2">
          <h2 id="verbs-missed" className="m-0 text-lead font-bold">
            Missed
          </h2>
          <ul className="m-0 flex list-none flex-col p-0">
            {missed.map((m) => (
              <li key={`${m.verb.id}-${m.ask}`} className="flex flex-col gap-1 border-b-[1.5px] border-line py-2 last:border-b-0">
                {m.ask === "group" ? (
                  <p className="m-0 text-meta">
                    <Mixed text={groupWhy(m.verb)} furigana={furigana} />
                  </p>
                ) : (
                  <Steps steps={steps(m.verb, m.ask)} furigana={furigana} />
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
