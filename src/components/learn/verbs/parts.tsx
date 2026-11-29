import { Fragment } from "react";

import { Chip, type Cover, COVER_BG } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { Mixed, Ruby } from "@/components/ui/ruby";
import type { LessonState, lessonStatus, PathLevel } from "@/lib/learn/verb-lessons";

/** Each level's notebook cover on the path. */
export const LEVEL_COVER: Record<PathLevel, Cover> = { N5: "mint", N4: "blue", N3: "lilac" };

type Status = ReturnType<typeof lessonStatus>;

/** "solid", "7 of your last 10 right", "new". */
export function statusLine(s: Status): string {
  if (s.state === "new") return "not practised yet";
  if (s.state === "solid") return `solid · ${s.recentRight} of the last ${s.recent} right`;
  return `${s.recentRight} of the last ${s.recent} right`;
}

const STATE_COVER: Record<LessonState, Cover> = { new: "butter", practising: "pink", solid: "mint" };
const STATE_LABEL: Record<LessonState, string> = { new: "new", practising: "practising", solid: "solid" };

export function StatusChip({ state }: { state: LessonState }) {
  return <Chip cover={STATE_COVER[state]}>{STATE_LABEL[state]}</Chip>;
}

/** A lesson's round glyph, in its level's cover. */
export function LessonGlyph({ glyph, cover, size = "md" }: { glyph: string; cover: Cover; size?: "md" | "lg" }) {
  const long = [...glyph].length > 2;
  const box = size === "lg" ? `size-14 ${long ? "text-lead" : "text-headline"}` : `size-11 ${long ? "text-meta" : "text-title"}`;
  return (
    <span
      aria-hidden="true"
      lang="ja"
      className={`grid shrink-0 place-items-center rounded-pill font-ja leading-none font-semibold text-on-cover ${box} ${COVER_BG[cover]}`}
    >
      {glyph}
    </span>
  );
}

/** How a form is made, a step at a time: 書く · group 1 → く → か (あ-row) → + ない → 書かない. The last step is the answer. */
export function Steps({ steps, furigana, onCover = false }: { steps: string[]; furigana: boolean; /** On a right/miss panel's soft fill. */ onCover?: boolean }) {
  const quiet = onCover ? "text-on-cover2" : "text-ink2";
  return (
    <ol aria-label="How it's made" className="m-0 flex list-none flex-wrap items-center gap-x-1.5 gap-y-1 p-0 text-meta">
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        return (
          <Fragment key={`${s}-${i}`}>
            {i > 0 && (
              <li aria-hidden="true" className={quiet}>
                <Icon name="arrow-right" size={16} />
              </li>
            )}
            <li className={last ? "font-ja text-lead leading-ja font-semibold" : `leading-ja ${quiet}`}>
              {last ? <Ruby text={s} furigana={furigana} /> : <Mixed text={s} furigana={furigana} />}
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
