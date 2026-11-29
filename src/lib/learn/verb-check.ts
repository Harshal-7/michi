/**
 * Checking a typed verb form and saying what went wrong. `mistakes` makes the usual wrong answers
 * for a verb and form, each with why it's wrong (書きない: "ない joins the あ-row"); a typed answer
 * that matches one gets that reason, and Pick mode offers them as the wrong choices. `steps` is how
 * the right answer is made, shown after every answer.
 */
import { toPlain } from "@content/schema";

import { finishKana, sameKana } from "@/lib/vocab/kana";

import {
  alternates,
  beforeRu,
  conjugate,
  FORM_SPECS,
  formLabel,
  FORMS,
  forms,
  isKuru,
  isSuru,
  lastSound,
  looksGroup2,
  ROW_KANA,
  ROW_TABLE,
  ROWS,
  TE_ENDINGS,
  teByRule,
  type Verb,
  type VerbForm,
  type VerbGroup,
  withEnding,
} from "./verbs";

export type Mistake = {
  /** The wrong form, ruby markup. */
  text: string;
  /** Why it's wrong, ruby markup. */
  why: string;
  /** Close enough to say so (食べれる for 食べられる). */
  near?: boolean;
};

/** Ruby markup → kana only: {書|か}かない → かかない. */
export const kanaOf = (markup: string) => markup.replace(/\{([^|}]+)\|([^}]+)\}/g, "$2").replace(/\[\[|\]\]/g, "");

const keep = (verb: Verb) => verb.ending.slice(0, -1);
const dict = (verb: Verb) => conjugate(verb, "dictionary");
const toTa = (te: string) => te.slice(0, -1) + (te.endsWith("で") ? "だ" : "た");
const songLine = (te: string) => {
  const t = TE_ENDINGS.find((x) => x.te === te)!;
  return `${t.from.join(" ")} → ${t.te}`;
};

/** The usual wrong answers for this verb and form, most likely first, each with why. */
export function mistakes(verb: Verb, form: VerbForm): Mistake[] {
  const right = conjugate(verb, form);
  // Compared as kana, since 来る's wrong readings share its kanji: {来|く}ない is a mistake, {来|こ}ない isn't.
  const accepted = new Set([right, ...alternates(verb, form)].map(kanaOf));
  const out: Mistake[] = [];
  const add = (text: string, why: string, near = false) => {
    const kana = kanaOf(text);
    if (accepted.has(kana) || out.some((m) => kanaOf(m.text) === kana)) return;
    out.push(near ? { text, why, near } : { text, why });
  };
  if (form === "dictionary") return out;
  const spec = FORM_SPECS[form];
  const label = formLabel(form);
  const d = dict(verb);
  const exception = verb.exceptions?.[form];

  if (isSuru(verb)) {
    const why = `する is irregular: the ${label} is ${right}.`;
    if (spec.g2 !== undefined) add(withEnding(verb, "す" + spec.g2), why);
    if (spec.row) add(withEnding(verb, ROW_TABLE["す"][spec.row] + spec.g1), why);
    if (form === "potential") add(withEnding(verb, "される"), `The potential of する is a different verb: ${right}.`);
    return out;
  }

  if (isKuru(verb)) {
    const [readingHere, kana] = spec.kuru;
    for (const r of ["く", "き", "こ"]) {
      if (r !== readingHere) add(`{来|${r}}${kana}`, `{来|く}る reads ${readingHere} before ${label}: ${right}.`);
    }
    if (spec.row) add(`{来|く}${ROW_TABLE["る"][spec.row]}${spec.g1}`, `{来|く}る is irregular, not group 1: ${right}.`);
    return out;
  }

  if (verb.group === 2) {
    const g2 = spec.g2!;
    if (form === "potential") {
      add(withEnding(verb, keep(verb) + "れる"), `${withEnding(verb, keep(verb) + "れる")} is heard in speech, but tests and polite Japanese want ${right}.`, true);
    }
    const why = `${d} is group 2: drop る and add ${g2}: ${right}.`;
    if (spec.row) add(withEnding(verb, keep(verb) + ROW_TABLE["る"][spec.row] + spec.g1), why);
    if (form === "te" || spec.from) {
      const te = keep(verb) + "って";
      add(withEnding(verb, form === "te" ? te : form === "ta" ? toTa(te) : toTa(te) + "ら"), why);
    }
    if (!spec.from && form !== "te") add(withEnding(verb, verb.ending + g2), `Drop る first, then add ${g2}: ${right}.`);
    return out;
  }

  // Group 1
  const last = lastSound(verb);
  if (exception !== undefined) {
    if (verb.ending === "ある" && (form === "nai" || form === "nakatta")) {
      add(withEnding(verb, keep(verb) + "ら" + spec.g1), `ある has no あら- form: its plain negative is just ${right}.`);
    }
    if (form === "te" || form === "ta" || form === "tara") {
      const te = keep(verb) + teByRule(verb);
      const wrong = form === "te" ? te : form === "ta" ? toTa(te) : toTa(te) + "ら";
      add(withEnding(verb, wrong), `${d} is the one exception to the て-form song: ${right}, not ${withEnding(verb, wrong)}.`);
    }
    return out;
  }

  if (form === "te" || spec.from) {
    const te = teByRule(verb);
    const make = (t: string) => keep(verb) + (form === "te" ? t : form === "ta" ? toTa(t) : toTa(t) + "ら");
    if (form !== "te" && te.endsWith("で")) {
      const half = keep(verb) + te.slice(0, -1) + "た";
      add(withEnding(verb, form === "ta" ? half : half + "ら"), `When the て-form ends in で, the た-form ends in だ: ${right}.`);
    }
    if (last === "る") add(withEnding(verb, keep(verb) + (form === "te" ? "て" : form === "ta" ? "た" : "たら")), groupOneRu(verb, right));
    for (const t of TE_ENDINGS) {
      if (t.te !== te) add(withEnding(verb, make(t.te)), `${last} is in the “${songLine(te)}” group: ${right}.`);
    }
    return out;
  }

  const row = spec.row!;
  const ending = spec.g1!;
  if (form === "causativePassive" && last === "す") {
    add(withEnding(verb, keep(verb) + "さされる"), `Verbs that end in す don't take the short される: ${right}.`);
  }
  if (last === "う" && row === "a") add(withEnding(verb, keep(verb) + "あ" + ending), `う turns into わ, not あ, before ${label}: ${right}.`);
  if (last === "る") add(withEnding(verb, keep(verb) + spec.g2!), groupOneRu(verb, right));
  const order: Row[] = row === "a" ? ["i", "u", "e", "o"] : row === "i" ? ["a", "u", "e", "o"] : ROWS.filter((r) => r !== row);
  for (const r of order) {
    const wrong = keep(verb) + ROW_TABLE[last][r] + ending;
    const why =
      r === "u"
        ? `Change the last sound first: ${last} → ${ROW_TABLE[last][row]} (${ROW_KANA[row]}-row), then ${ending ? `add ${ending}` : "stop"}: ${right}.`
        : `${capital(label)} joins the ${ROW_KANA[row]}-row, not the ${ROW_KANA[r]}-row: ${last} → ${ROW_TABLE[last][row]}, so ${right}.`;
    add(withEnding(verb, wrong), why);
  }
  return out;
}

type Row = (typeof ROWS)[number];
const capital = (s: string) => (/^[a-z]/.test(s) ? s[0].toUpperCase() + s.slice(1) : s);

function groupOneRu(verb: Verb, right: string): string {
  const d = dict(verb);
  return looksGroup2(verb)
    ? `${d} ends in ${ROW_KANA[beforeRu(verb)!]}る but it's group 1, so る changes instead of dropping: ${right}.`
    : `${d} is group 1: る changes, it doesn't drop: ${right}.`;
}

export type Checked = {
  right: boolean;
  /** Matched a known mistake that's nearly right. */
  near: boolean;
  /** Why it's wrong, when it matched a known mistake. */
  why: string | null;
  /** What was typed, with romaji finished into kana. */
  typed: string;
};

/** Whether typed text is this form, in kanji or kana (or a mix that matches either). */
function same(typed: string, markup: string): boolean {
  return typed === toPlain(markup) || sameKana(typed) === sameKana(kanaOf(markup));
}

/** Checks a typed answer; kanji or kana both count, romaji is finished into kana first. */
export function checkForm(verb: Verb, form: VerbForm, input: string): Checked {
  const typed = finishKana(input);
  if ([conjugate(verb, form), ...alternates(verb, form)].some((m) => same(typed, m))) return { right: true, near: false, why: null, typed };
  const mistake = mistakes(verb, form).find((m) => same(typed, m.text));
  if (mistake) return { right: false, near: !!mistake.near, why: mistake.why, typed };
  // Another form of the same verb: say which one it is.
  const other = forms(verb).find((f) => f !== form && same(typed, conjugate(verb, f)));
  if (other) return { right: false, near: false, why: `That's the ${formName(other)} (${FORM_SPECS[other].name}).`, typed };
  return { right: false, near: false, why: null, typed };
}

/** How the right answer is made, a step at a time (ruby markup). */
export function steps(verb: Verb, form: VerbForm): string[] {
  const right = conjugate(verb, form);
  const spec = FORM_SPECS[form];
  const d = dict(verb);
  if (form === "dictionary") return [right];
  if (isSuru(verb)) return [`${d} · irregular`, right];
  if (isKuru(verb)) return [`${d} · irregular`, `{来|く} reads ${spec.kuru[0]} here`, right];
  if (verb.exceptions?.[form] !== undefined) return [`${d} · exception`, right];
  if (form === "ta") return [`て-form ${conjugate(verb, "te")}`, "て → た, で → だ", right];
  if (form === "tara") return [`た-form ${conjugate(verb, "ta")}`, "+ ら", right];
  if (verb.group === 2) return [`${d} · group 2`, `drop る: ${withEnding(verb, verb.ending.slice(0, -1))}`, `+ ${spec.g2}`, right];
  const last = lastSound(verb);
  if (form === "te") return [`${d} · group 1`, songLine(teByRule(verb)), right];
  if (form === "causativePassive" && last === "す") return [`${d} · group 1`, "す → さ", "+ せられる", right];
  const row = spec.row!;
  return [`${d} · group 1`, `${last} → ${ROW_TABLE[last][row]} (${ROW_KANA[row]}-row)`, ...(spec.g1 ? [`+ ${spec.g1}`] : []), right];
}

/** Why a verb is in its group (for the Groups lesson). */
export function groupWhy(verb: Verb): string {
  const d = dict(verb);
  if (verb.group === 3) return isSuru(verb) && verb.base ? `${d} is a noun + する, and every する verb is group 3.` : `${d} is one of the two irregular verbs: する and {来|く}る.`;
  if (verb.group === 2) return `${d} ends in ${ROW_KANA[beforeRu(verb) ?? "e"]}る, like most group 2 verbs.`;
  if (looksGroup2(verb)) return `${d} ends in ${ROW_KANA[beforeRu(verb)!]}る but it's one of the group 1 verbs that look like group 2. Learn it with the word.`;
  if (lastSound(verb) === "る") return `${d} ends in る after an あ, う or お sound, so it can only be group 1.`;
  return `${d} ends in ${lastSound(verb)}, not る, so it's group 1.`;
}

export type Choices = { options: string[]; answer: number };

/** Four choices for Pick mode: the right form and the likeliest mistakes, then other forms of the verb. */
export function choices(verb: Verb, form: VerbForm, random: () => number = Math.random): Choices {
  const right = conjugate(verb, form);
  // Choices must look different with furigana off, so they're compared without it.
  const options = [right];
  const offer = (text: string) => {
    if (options.length < 4 && !options.some((o) => toPlain(o) === toPlain(text))) options.push(text);
  };
  mistakes(verb, form).forEach((m) => offer(m.text));
  for (const f of FORMS) if (f !== form && !verb.skip?.includes(f)) offer(conjugate(verb, f));
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { options, answer: options.indexOf(right) };
}

export const GROUPS: VerbGroup[] = [1, 2, 3];

/** One line on how a form is made, for the mixed rounds. */
export function ruleLine(form: VerbForm): string {
  const spec = FORM_SPECS[form];
  if (form === "te") return "group 1: the て-form song · group 2: + て · して, {来|き}て";
  if (form === "ta") return "the て-form, with て → た and で → だ";
  if (form === "tara") return "the た-form + ら";
  const g1 = form === "causativePassive" ? "あ-row + される (す verbs: させられる)" : `${ROW_KANA[spec.row!]}-row${spec.g1 ? ` + ${spec.g1}` : ""}`;
  return `group 1: ${g1} · group 2: drop る + ${spec.g2} · ${spec.suru}, {来|${spec.kuru[0]}}${spec.kuru[1]}`;
}

/** "ない-form", "potential form", "dictionary form". */
export function formName(form: VerbForm): string {
  const label = formLabel(form);
  return label.endsWith("form") ? label : /[ぁ-ん]$/.test(label) ? `${label}-form` : `${label} form`;
}
