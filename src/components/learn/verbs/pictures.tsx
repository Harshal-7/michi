"use client";

import { toPlain } from "@content/schema";
import { useState } from "react";

import { ChoiceChips } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { Mixed, Ruby } from "@/components/ui/ruby";
import { SpeakButton } from "@/components/ui/speak-button";
import { ruleLine } from "@/lib/learn/verb-check";
import type { VerbLesson } from "@/lib/learn/verb-lessons";
import {
  conjugate,
  FORM_SPECS,
  formLabel,
  lastSound,
  reading,
  ROW_KANA,
  ROW_TABLE,
  ROWS,
  TE_ENDINGS,
  type Verb,
  type VerbForm,
  verbById,
  VERBS,
  withEnding,
} from "@/lib/learn/verbs";

const pick = (ids: string[]) => ids.map((id) => verbById(id)!);
const ROW_VERBS = pick(["書く", "話す", "待つ", "読む", "買う", "帰る"]);
const G2_VERBS = pick(["食べる", "見る"]);
const G3_VERBS = pick(["する", "来る"]);

/** A small heading inside a picture. */
function Part({ children }: { children: React.ReactNode }) {
  return <h3 className="m-0 text-body font-bold">{children}</h3>;
}

/** 食べ + struck-through る + ない → 食べない. */
function DropRu({ verb, form, furigana }: { verb: Verb; form: VerbForm; furigana: boolean }) {
  const add = FORM_SPECS[form].g2!;
  return (
    <li className="flex flex-wrap items-baseline gap-x-1.5 font-ja text-title leading-ja font-semibold">
      <span lang="ja">
        <Ruby text={withEnding(verb, verb.ending.slice(0, -1))} furigana={furigana} />
        <s className="text-ink3">る</s>
      </span>
      <span className="text-ink2">+</span>
      <span lang="ja" className="text-accent">
        {add}
      </span>
      <Icon name="arrow-right" size={18} className="self-center text-ink3" />
      <Ruby text={conjugate(verb, form)} furigana={furigana} />
    </li>
  );
}

/** A dictionary form and one form of it, with a play button. */
export function FormPair({ verb, from = "dictionary", form, furigana }: { verb: Verb; from?: VerbForm; form: VerbForm; furigana: boolean }) {
  return (
    <li className="flex min-h-13 items-center gap-3 border-b-[1.5px] border-line py-1 last:border-b-0">
      <span className="flex min-w-0 flex-auto flex-wrap items-baseline gap-x-2 font-ja text-title leading-ja font-semibold">
        <Ruby text={conjugate(verb, from)} furigana={furigana} className="text-ink2" />
        <Icon name="arrow-right" size={18} className="self-center text-ink3" />
        <Ruby text={conjugate(verb, form)} furigana={furigana} />
        <span className="font-sans text-meta font-medium text-ink2">{verb.meaning}</span>
      </span>
      <SpeakButton variant="icon" text={reading(verb, form)} label={`Play ${toPlain(conjugate(verb, form))}`} />
    </li>
  );
}

/**
 * The row shift (after Aeron Buchanan's chart): pick a group 1 verb and see its last sound move
 * along its あいうえお row to the form's row, then the ending join. Group 2 drops る; する and 来る
 * are shown as they are.
 */
export function RowPicture({ lesson, furigana }: { lesson: VerbLesson; furigana: boolean }) {
  const forms = lesson.asks.filter((a): a is VerbForm => a !== "group" && FORM_SPECS[a].row !== undefined);
  const [form, setForm] = useState<VerbForm>(forms[0]);
  const [verbId, setVerbId] = useState(ROW_VERBS[0].id);
  const verb = verbById(verbId)!;
  const spec = FORM_SPECS[form];
  const row = spec.row!;
  const last = lastSound(verb);
  const sounds = ROW_TABLE[last];
  const special = form === "causativePassive" && last === "す";
  const result = conjugate(verb, form);
  return (
    <div className="flex flex-col gap-4">
      {forms.length > 1 && (
        <ChoiceChips label="Ending" options={forms.map((f) => ({ value: f, label: FORM_SPECS[f].label, ja: true }))} value={form} onChange={setForm} />
      )}
      <div className="flex flex-col gap-2.5">
        <Part>
          <Mixed text={`Group 1: the last sound moves to the ${ROW_KANA[row]}-row`} />
        </Part>
        <ChoiceChips label="Verb" options={ROW_VERBS.map((v) => ({ value: v.id, label: v.id, ja: true }))} value={verbId} onChange={setVerbId} />
        <div
          role="img"
          aria-label={`${ROWS.map((r) => sounds[r]).join(" ")}: ${last} moves to ${sounds[row]}`}
          className="grid grid-cols-5 gap-1.5 laptop:gap-2"
        >
          {ROWS.map((r) => {
            const on = r === row;
            const from = r === "u";
            return (
              <span
                key={r}
                className={`flex h-20 flex-col items-center justify-center gap-0.5 rounded-btn-lg transition-colors duration-200 ${
                  on ? "border-2 border-accent bg-cover-blue text-on-cover" : from ? "border-2 border-dashed border-line-strong bg-surface" : "bg-surface2 text-ink2"
                }`}
              >
                <span aria-hidden="true" className={`text-caption font-bold ${on ? "text-on-cover2" : "text-ink2"}`}>
                  {ROW_KANA[r]}
                </span>
                <span aria-hidden="true" lang="ja" className="font-ja text-headline leading-none font-semibold">
                  {sounds[r]}
                </span>
              </span>
            );
          })}
        </div>
        <div className="flex items-center gap-3">
          <p className="m-0 flex min-w-0 flex-auto flex-wrap items-center gap-x-2 gap-y-1 font-ja text-title leading-ja font-semibold">
            <Ruby text={conjugate(verb, "dictionary")} furigana={furigana} className="text-ink2" />
            <Icon name="arrow-right" size={18} className="text-ink3" />
            {special ? (
              <span lang="ja">
                <Ruby text={withEnding(verb, verb.ending.slice(0, -1) + "さ")} furigana={furigana} /> + <span className="text-accent">せられる</span>
              </span>
            ) : (
              <span lang="ja">
                <Ruby text={withEnding(verb, verb.ending.slice(0, -1))} furigana={furigana} />
                <span className="text-accent underline decoration-2 underline-offset-6">{sounds[row]}</span>
                {spec.g1 && <> + {spec.g1}</>}
              </span>
            )}
            <span className="text-ink2">=</span>
            <Ruby text={result} furigana={furigana} className="text-headline" />
          </p>
          <SpeakButton variant="icon" text={reading(verb, form)} label={`Play ${toPlain(result)}`} />
        </div>
        <p className="m-0 text-meta text-ink2">
          {special ? (
            <Mixed text="Verbs that end in す take the long ending: さ + せられる." />
          ) : (
            <Mixed text={`${verb.meaning} · ${last} → ${sounds[row]}${last === "う" && row === "a" ? " (う's あ-row sound is わ)" : ""}`} />
          )}
          {verb.note && (
            <>
              {" "}
              · <Mixed text={verb.note} furigana={furigana} />
            </>
          )}
        </p>
      </div>

      <div className="flex flex-col gap-1.5 border-t-[1.5px] border-line pt-3.5">
        <Part>
          <Mixed text={`Group 2: drop る, add ${spec.g2}`} />
        </Part>
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {G2_VERBS.map((v) => (
            <DropRu key={v.id} verb={v} form={form} furigana={furigana} />
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-1.5 border-t-[1.5px] border-line pt-3.5">
        <Part>Group 3: learn these two as they are</Part>
        <ul className="m-0 flex list-none flex-col p-0">
          {G3_VERBS.map((v) => (
            <FormPair key={v.id} verb={v} form={form} furigana={furigana} />
          ))}
        </ul>
      </div>
    </div>
  );
}

const sayLine = (from: string[], te: string) => `${from.join("、")}、${te}`;

/** The て-form song: the group 1 endings in five lines, with examples, then 行く and groups 2 and 3. */
export function TeSong({ furigana }: { furigana: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Part>Group 1: sing the last sound</Part>
        <ul className="m-0 flex list-none flex-col p-0">
          {TE_ENDINGS.map((t) => {
            const examples = VERBS.filter((v) => v.group === 1 && !v.exceptions?.te && t.from.includes(lastSound(v)) && v.level === "N5").slice(0, 3);
            return (
              <li key={t.te} className="flex min-h-15 items-center gap-3 border-b-[1.5px] border-line py-1.5 last:border-b-0">
                <span className="flex min-w-0 flex-auto flex-col gap-0.5">
                  <span lang="ja" className="flex flex-wrap items-baseline gap-x-2 font-ja text-headline leading-tight font-semibold">
                    <span>{t.from.join(" ")}</span>
                    <Icon name="arrow-right" size={20} className="self-center text-ink3" />
                    <span className="text-accent">{t.te}</span>
                  </span>
                  <span className="flex flex-wrap gap-x-3 font-ja text-body leading-ja">
                    {examples.map((v) => (
                      <Ruby key={v.id} text={conjugate(v, "te")} furigana={furigana} />
                    ))}
                  </span>
                </span>
                <SpeakButton variant="icon" text={sayLine(t.from, t.te)} label={`Say ${t.from.join(" ")} ${t.te}`} />
              </li>
            );
          })}
        </ul>
        <div className="flex flex-col gap-0.5 rounded-btn-lg bg-warn-soft px-4 py-2.5 text-on-cover [&_rt]:text-on-cover2">
          <p className="m-0 text-meta font-bold">One exception</p>
          <p className="m-0 flex flex-wrap items-baseline gap-x-2 font-ja text-title leading-ja font-semibold">
            <Ruby text="{行|い}く → {行|い}って" furigana={furigana} />
            <span className="font-sans text-meta font-medium text-on-cover2">
              <Mixed text="not {行|い}いて" furigana={furigana} />
            </span>
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-1.5 border-t-[1.5px] border-line pt-3.5">
        <Part>
          <Mixed text="Groups 2 and 3: + て" />
        </Part>
        <ul className="m-0 flex list-none flex-col p-0">
          {[...G2_VERBS, ...G3_VERBS].map((v) => (
            <FormPair key={v.id} verb={v} form="te" furigana={furigana} />
          ))}
        </ul>
      </div>
    </div>
  );
}

const FROM_VERBS = pick(["書く", "泳ぐ", "読む", "待つ", "話す", "行く", "食べる", "来る"]);

/** た from て (て → た, で → だ), or たら from た (+ ら): pairs for every kind of ending. */
export function FromPicture({ from, form, furigana }: { from: "te" | "ta"; form: VerbForm; furigana: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <Part>
        <Mixed text={from === "te" ? "Make the て-form, then て → た and で → だ" : "Make the た-form, then add ら"} />
      </Part>
      <ul className="m-0 flex list-none flex-col p-0">
        {FROM_VERBS.map((v) => (
          <FormPair key={v.id} verb={v} from={from} form={form} furigana={furigana} />
        ))}
      </ul>
    </div>
  );
}

const GROUPS = [
  { title: "Group 1 · most verbs", rule: "Ends in an う-row sound: う く ぐ す つ ぬ ぶ む る. The last sound changes.", verbs: pick(["書く", "飲む", "話す", "買う"]) },
  { title: "Group 2 · いる and える verbs", rule: "Ends in いる or える. Drop る, add the ending.", verbs: pick(["食べる", "見る", "起きる", "教える"]) },
  { title: "Group 3 · two irregulars", rule: "する and {来|く}る, plus every noun + する.", verbs: pick(["する", "来る", "勉強する"]) },
];
const LOOK_ALIKES = pick(["入る", "帰る", "走る", "切る"]);

/** The three groups side by side, then the group 1 verbs that look like group 2. */
export function GroupsPicture({ furigana }: { furigana: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <ul className="m-0 grid list-none gap-2.5 p-0 laptop:grid-cols-3">
        {GROUPS.map((g) => (
          <li key={g.title} className="flex flex-col gap-1.5 rounded-btn-lg bg-surface2 px-4 py-3.5">
            <h3 className="m-0 text-body font-black">
              <Mixed text={g.title} />
            </h3>
            <p className="m-0 text-meta text-ink2">
              <Mixed text={g.rule} furigana={furigana} />
            </p>
            <p className="m-0 flex flex-wrap gap-x-3 font-ja text-title leading-ja font-semibold">
              {g.verbs.map((v) => (
                <Ruby key={v.id} text={conjugate(v, "dictionary")} furigana={furigana} />
              ))}
            </p>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-1.5">
        <Part>
          <Mixed text="Look like group 2, but they're group 1" />
        </Part>
        <ul className="m-0 flex list-none flex-col p-0">
          {LOOK_ALIKES.map((v) => (
            <li key={v.id} className="flex min-h-13 items-center gap-3 border-b-[1.5px] border-line py-1 last:border-b-0">
              <span className="flex min-w-0 flex-auto flex-wrap items-baseline gap-x-2">
                <Ruby text={conjugate(v, "dictionary")} furigana={furigana} className="font-ja text-title leading-ja font-semibold" />
                <span className="text-meta text-ink2">{v.meaning}</span>
                <span className="text-meta text-ink2">
                  · <Ruby text={conjugate(v, "masu")} furigana={furigana} />, <Ruby text={conjugate(v, "nai")} furigana={furigana} />
                </span>
              </span>
              <SpeakButton variant="icon" text={reading(v, "dictionary")} label={`Play ${v.id}`} />
            </li>
          ))}
        </ul>
        <p className="m-0 text-meta text-ink2">
          <Mixed text="{切|き}る (cut, group 1) and {着|き}る (wear, group 2) sound the same: {切|き}らない, {着|き}ない." furigana={furigana} />
        </p>
      </div>
    </div>
  );
}

/** Every form in a mixed round, with how it's made. */
export function MixPicture({ lesson, furigana }: { lesson: VerbLesson; furigana: boolean }) {
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {lesson.asks.map((a) =>
        a === "group" ? null : (
          <li key={a} className="flex flex-col gap-0.5 border-b-[1.5px] border-line py-2.5 last:border-b-0">
            <span className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-ja text-title font-semibold">
                <Mixed text={formLabel(a)} />
              </span>
              <span className="text-meta font-bold">{FORM_SPECS[a].name}</span>
            </span>
            <span className="text-meta leading-ja text-ink2">
              <Mixed text={ruleLine(a)} furigana={furigana} />
            </span>
          </li>
        ),
      )}
    </ul>
  );
}
