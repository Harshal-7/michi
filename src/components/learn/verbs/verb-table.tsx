"use client";

import { useState } from "react";

import { SectionTitle } from "@/components/ui/page-header";
import { Mixed, Ruby } from "@/components/ui/ruby";
import { Segmented } from "@/components/ui/segmented";
import { type PathLevel, PATH_LEVELS } from "@/lib/learn/verb-lessons";
import { conjugate, formLabel, type VerbForm, VERBS } from "@/lib/learn/verbs";

const COLUMNS: Record<PathLevel, VerbForm[]> = {
  N5: ["masu", "nai", "te", "ta"],
  N4: ["potential", "volitional", "ba", "tara", "imperative", "passive", "causative"],
  N3: ["causativePassive"],
};

/** Every verb and its forms for one level, to look something up. Scrolls sideways on a phone. */
export function VerbTable({ furigana }: { furigana: boolean }) {
  const [level, setLevel] = useState<PathLevel>("N5");
  const columns = COLUMNS[level];
  const verbs = VERBS.filter((v) => level !== "N5" || v.level === "N5");
  return (
    <section aria-labelledby="look-up" className="flex flex-col gap-3 rounded-card border-[1.5px] border-line bg-surface px-5 pt-3 pb-4 shadow-card">
      <SectionTitle id="look-up">Look up a verb</SectionTitle>
      <Segmented
        label="Forms for"
        name="verb-table-level"
        value={level}
        onChange={setLevel}
        options={PATH_LEVELS.map((l) => ({ value: l, label: `${l} forms` }))}
      />
      <div className="-mx-5 overflow-x-auto px-5">
        <table className="w-full border-collapse">
          <caption className="sr-only">
            {verbs.length} verbs and their {level} forms
          </caption>
          <thead>
            <tr className="text-left text-meta text-ink2">
              <th className="py-1 pr-4 font-bold">Verb</th>
              {columns.map((c) => (
                <th key={c} className="py-1 pr-4 font-bold whitespace-nowrap">
                  <Mixed text={formLabel(c)} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {verbs.map((v) => (
              <tr key={v.id} className="border-t-[1.5px] border-line">
                <th scope="row" className="py-1.5 pr-4 text-left align-top font-normal">
                  <span className="flex min-w-24 flex-col">
                    <Ruby text={conjugate(v, "dictionary")} furigana={furigana} className="font-ja text-lead leading-ja font-semibold" />
                    <span className="text-caption text-ink2">
                      {v.meaning} · group {v.group}
                    </span>
                  </span>
                </th>
                {columns.map((c) => (
                  <td key={c} className="py-1.5 pr-4 align-top whitespace-nowrap">
                    {v.skip?.includes(c) ? (
                      <span className="text-ink3" aria-label="not used">
                        –
                      </span>
                    ) : (
                      <Ruby text={conjugate(v, c)} furigana={furigana} className="font-ja text-lead leading-ja font-semibold" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
