/**
 * Verb forms in Learn: the three verb groups and every form from N5 to N3, written fresh for Michi.
 * Every form is made by `conjugate` from one table of how each form is built (FORM_SPECS), so the
 * rules the lessons draw, the answers practice checks and the lookup table can't disagree;
 * verbs.test.ts checks it against forms written out by hand.
 *
 * The idea the lessons teach (after Aeron Buchanan's verb chart): a group 1 verb's last sound moves
 * along its あいうえお row, and each row is the base a family of endings joins: the い-row takes ます,
 * the あ-row ない, passive and causative, the え-row ば, the potential and the command, the お-row the
 * volitional. Group 2 verbs drop る and take the ending as it is. する and 来る are learned as they are.
 */

export type VerbGroup = 1 | 2 | 3;
export type VerbLevel = "N5" | "N4";

export const FORMS = [
  "dictionary",
  "masu",
  "masen",
  "mashita",
  "masendeshita",
  "nai",
  "nakatta",
  "te",
  "ta",
  "potential",
  "volitional",
  "ba",
  "tara",
  "imperative",
  "passive",
  "causative",
  "causativePassive",
] as const;
export type VerbForm = (typeof FORMS)[number];
export const isVerbForm = (s: string): s is VerbForm => (FORMS as readonly string[]).includes(s);

export const ROWS = ["a", "i", "u", "e", "o"] as const;
export type Row = (typeof ROWS)[number];
/** The row's name as a learner says it: "あ-row". */
export const ROW_KANA: Record<Row, string> = { a: "あ", i: "い", u: "う", e: "え", o: "お" };

export type Verb = {
  /** The dictionary form as written, which is also its id: 書く, 勉強する, ある. */
  id: string;
  /** The kanji part, "" when the verb is written in kana (する, ある, いる). */
  base: string;
  /** The kanji part's reading in the dictionary form. */
  baseReading: string;
  /** The kana after the kanji in the dictionary form: く in 書く, べる in 食べる. */
  ending: string;
  meaning: string;
  group: VerbGroup;
  level: VerbLevel;
  /** Why it's worth a look, when it's a trap: "ends in える but is group 1". */
  note?: string;
  /** The kana after the kanji for forms that break the rule: 行く → って. */
  exceptions?: Partial<Record<VerbForm, string>>;
  /** Forms that sound odd or aren't used for this verb, left out of practice and the table. */
  skip?: VerbForm[];
};

type VerbSeed = Omit<Verb, "id">;
const v = (seed: VerbSeed): Verb => ({ ...seed, id: seed.base + seed.ending });

/** Things and feelings, not people: no "can be", "let" or commands. */
const NO_PERSON: VerbForm[] = ["potential", "volitional", "imperative", "passive", "causative", "causativePassive"];

export const VERBS: Verb[] = [
  // Group 1, N5
  v({ base: "書", baseReading: "か", ending: "く", meaning: "write", group: 1, level: "N5" }),
  v({ base: "聞", baseReading: "き", ending: "く", meaning: "listen, ask", group: 1, level: "N5" }),
  v({ base: "歩", baseReading: "ある", ending: "く", meaning: "walk", group: 1, level: "N5" }),
  v({
    base: "行",
    baseReading: "い",
    ending: "く",
    meaning: "go",
    group: 1,
    level: "N5",
    note: "て-form {行|い}って, not {行|い}いて",
    exceptions: { te: "って", ta: "った", tara: "ったら" },
  }),
  v({ base: "泳", baseReading: "およ", ending: "ぐ", meaning: "swim", group: 1, level: "N5" }),
  v({ base: "急", baseReading: "いそ", ending: "ぐ", meaning: "hurry", group: 1, level: "N5" }),
  v({ base: "話", baseReading: "はな", ending: "す", meaning: "speak", group: 1, level: "N5" }),
  v({ base: "貸", baseReading: "か", ending: "す", meaning: "lend", group: 1, level: "N5" }),
  v({ base: "買", baseReading: "か", ending: "う", meaning: "buy", group: 1, level: "N5" }),
  v({ base: "会", baseReading: "あ", ending: "う", meaning: "meet", group: 1, level: "N5" }),
  v({ base: "言", baseReading: "い", ending: "う", meaning: "say", group: 1, level: "N5" }),
  v({ base: "待", baseReading: "ま", ending: "つ", meaning: "wait", group: 1, level: "N5" }),
  v({ base: "持", baseReading: "も", ending: "つ", meaning: "hold, have", group: 1, level: "N5" }),
  v({ base: "取", baseReading: "と", ending: "る", meaning: "take", group: 1, level: "N5" }),
  v({ base: "入", baseReading: "はい", ending: "る", meaning: "enter", group: 1, level: "N5", note: "ends in いる but is group 1" }),
  v({ base: "帰", baseReading: "かえ", ending: "る", meaning: "go home", group: 1, level: "N5", note: "ends in える but is group 1" }),
  v({ base: "走", baseReading: "はし", ending: "る", meaning: "run", group: 1, level: "N5", note: "ends in いる but is group 1" }),
  v({ base: "切", baseReading: "き", ending: "る", meaning: "cut", group: 1, level: "N5", note: "ends in いる but is group 1; {着|き}る (wear) is group 2" }),
  v({ base: "読", baseReading: "よ", ending: "む", meaning: "read", group: 1, level: "N5" }),
  v({ base: "飲", baseReading: "の", ending: "む", meaning: "drink", group: 1, level: "N5" }),
  v({ base: "住", baseReading: "す", ending: "む", meaning: "live (somewhere)", group: 1, level: "N5" }),
  v({ base: "遊", baseReading: "あそ", ending: "ぶ", meaning: "play", group: 1, level: "N5" }),
  v({ base: "呼", baseReading: "よ", ending: "ぶ", meaning: "call", group: 1, level: "N5" }),
  v({
    base: "死",
    baseReading: "し",
    ending: "ぬ",
    meaning: "die",
    group: 1,
    level: "N5",
    note: "the only verb that ends in ぬ",
    skip: ["volitional", "imperative", "causativePassive"],
  }),
  v({
    base: "",
    baseReading: "",
    ending: "ある",
    meaning: "there is (things)",
    group: 1,
    level: "N5",
    note: "plain negative is just ない",
    exceptions: { nai: "ない", nakatta: "なかった" },
    skip: NO_PERSON,
  }),
  // Group 2, N5
  v({ base: "食", baseReading: "た", ending: "べる", meaning: "eat", group: 2, level: "N5" }),
  v({ base: "見", baseReading: "み", ending: "る", meaning: "see, watch", group: 2, level: "N5" }),
  v({ base: "起", baseReading: "お", ending: "きる", meaning: "get up", group: 2, level: "N5" }),
  v({ base: "寝", baseReading: "ね", ending: "る", meaning: "sleep", group: 2, level: "N5" }),
  v({ base: "出", baseReading: "で", ending: "る", meaning: "go out, leave", group: 2, level: "N5" }),
  v({ base: "着", baseReading: "き", ending: "る", meaning: "wear", group: 2, level: "N5" }),
  v({ base: "教", baseReading: "おし", ending: "える", meaning: "teach", group: 2, level: "N5" }),
  v({ base: "開", baseReading: "あ", ending: "ける", meaning: "open", group: 2, level: "N5" }),
  v({ base: "借", baseReading: "か", ending: "りる", meaning: "borrow", group: 2, level: "N5" }),
  v({
    base: "",
    baseReading: "",
    ending: "いる",
    meaning: "there is (people, animals)",
    group: 2,
    level: "N5",
    skip: ["passive", "causative", "causativePassive"],
  }),
  // Group 3, N5
  v({ base: "", baseReading: "", ending: "する", meaning: "do", group: 3, level: "N5" }),
  v({ base: "来", baseReading: "く", ending: "る", meaning: "come", group: 3, level: "N5", note: "read く, き or こ" }),
  v({ base: "勉強", baseReading: "べんきょう", ending: "する", meaning: "study", group: 3, level: "N5" }),
  // N4
  v({ base: "使", baseReading: "つか", ending: "う", meaning: "use", group: 1, level: "N4" }),
  v({ base: "手伝", baseReading: "てつだ", ending: "う", meaning: "help", group: 1, level: "N4" }),
  v({ base: "働", baseReading: "はたら", ending: "く", meaning: "work", group: 1, level: "N4" }),
  v({ base: "押", baseReading: "お", ending: "す", meaning: "push", group: 1, level: "N4" }),
  v({ base: "送", baseReading: "おく", ending: "る", meaning: "send", group: 1, level: "N4" }),
  v({ base: "作", baseReading: "つく", ending: "る", meaning: "make", group: 1, level: "N4" }),
  v({ base: "運", baseReading: "はこ", ending: "ぶ", meaning: "carry", group: 1, level: "N4" }),
  v({ base: "休", baseReading: "やす", ending: "む", meaning: "rest", group: 1, level: "N4" }),
  v({ base: "決", baseReading: "き", ending: "める", meaning: "decide", group: 2, level: "N4" }),
  v({ base: "忘", baseReading: "わす", ending: "れる", meaning: "forget", group: 2, level: "N4" }),
  v({ base: "考", baseReading: "かんが", ending: "える", meaning: "think about", group: 2, level: "N4" }),
  v({ base: "調", baseReading: "しら", ending: "べる", meaning: "look up", group: 2, level: "N4" }),
  v({ base: "運転", baseReading: "うんてん", ending: "する", meaning: "drive", group: 3, level: "N4" }),
];

/** A group 1 verb's last sound along its row: く → か き く け こ. う's あ-row sound is わ. */
export const ROW_TABLE: Record<string, Record<Row, string>> = {
  う: { a: "わ", i: "い", u: "う", e: "え", o: "お" },
  く: { a: "か", i: "き", u: "く", e: "け", o: "こ" },
  ぐ: { a: "が", i: "ぎ", u: "ぐ", e: "げ", o: "ご" },
  す: { a: "さ", i: "し", u: "す", e: "せ", o: "そ" },
  つ: { a: "た", i: "ち", u: "つ", e: "て", o: "と" },
  ぬ: { a: "な", i: "に", u: "ぬ", e: "ね", o: "の" },
  ぶ: { a: "ば", i: "び", u: "ぶ", e: "べ", o: "ぼ" },
  む: { a: "ま", i: "み", u: "む", e: "め", o: "も" },
  る: { a: "ら", i: "り", u: "る", e: "れ", o: "ろ" },
};

/** Group 1 て-forms by the last sound, the way the て-form song groups them. */
export const TE_ENDINGS: { from: string[]; te: string }[] = [
  { from: ["う", "つ", "る"], te: "って" },
  { from: ["む", "ぶ", "ぬ"], te: "んで" },
  { from: ["く"], te: "いて" },
  { from: ["ぐ"], te: "いで" },
  { from: ["す"], te: "して" },
];

/**
 * How each form is made. `row` + `g1` for group 1 (the last sound moves to the row, then the
 * ending joins); `g2` joins group 2's stem (る dropped); `from` forms are built on another form
 * (た from て, たら from た). する's and 来る's are written out.
 */
export type FormSpec = {
  /** What the learner calls it: "ない-form". Ruby markup allowed. */
  label: string;
  /** The English name: "plain negative". */
  name: string;
  row?: Row;
  g1?: string;
  g2?: string;
  from?: "te" | "ta";
  suru: string;
  /** 来る: the reading of 来 and the kana after it. */
  kuru: [reading: string, kana: string];
};

export const FORM_SPECS: Record<VerbForm, FormSpec> = {
  dictionary: { label: "dictionary form", name: "plain present", row: "u", g1: "", g2: "る", suru: "する", kuru: ["く", "る"] },
  masu: { label: "ます", name: "polite", row: "i", g1: "ます", g2: "ます", suru: "します", kuru: ["き", "ます"] },
  masen: { label: "ません", name: "polite negative", row: "i", g1: "ません", g2: "ません", suru: "しません", kuru: ["き", "ません"] },
  mashita: { label: "ました", name: "polite past", row: "i", g1: "ました", g2: "ました", suru: "しました", kuru: ["き", "ました"] },
  masendeshita: {
    label: "ませんでした",
    name: "polite past negative",
    row: "i",
    g1: "ませんでした",
    g2: "ませんでした",
    suru: "しませんでした",
    kuru: ["き", "ませんでした"],
  },
  nai: { label: "ない", name: "plain negative", row: "a", g1: "ない", g2: "ない", suru: "しない", kuru: ["こ", "ない"] },
  nakatta: { label: "なかった", name: "plain past negative", row: "a", g1: "なかった", g2: "なかった", suru: "しなかった", kuru: ["こ", "なかった"] },
  te: { label: "て", name: "joining form", g2: "て", suru: "して", kuru: ["き", "て"] },
  ta: { label: "た", name: "plain past", from: "te", g2: "た", suru: "した", kuru: ["き", "た"] },
  potential: { label: "potential", name: "can do", row: "e", g1: "る", g2: "られる", suru: "できる", kuru: ["こ", "られる"] },
  volitional: { label: "volitional", name: "let's, I'll", row: "o", g1: "う", g2: "よう", suru: "しよう", kuru: ["こ", "よう"] },
  ba: { label: "ば", name: "if", row: "e", g1: "ば", g2: "れば", suru: "すれば", kuru: ["く", "れば"] },
  tara: { label: "たら", name: "if, when", from: "ta", g2: "たら", suru: "したら", kuru: ["き", "たら"] },
  imperative: { label: "command", name: "do it!", row: "e", g1: "", g2: "ろ", suru: "しろ", kuru: ["こ", "い"] },
  passive: { label: "passive", name: "is done (to)", row: "a", g1: "れる", g2: "られる", suru: "される", kuru: ["こ", "られる"] },
  causative: { label: "causative", name: "make, let", row: "a", g1: "せる", g2: "させる", suru: "させる", kuru: ["こ", "させる"] },
  causativePassive: {
    label: "causative-passive",
    name: "be made to",
    row: "a",
    g1: "される",
    g2: "させられる",
    suru: "させられる",
    kuru: ["こ", "させられる"],
  },
};

export const formLabel = (form: VerbForm) => FORM_SPECS[form].label;

export const isSuru = (verb: Verb) => verb.group === 3 && verb.ending === "する";
export const isKuru = (verb: Verb) => verb.group === 3 && verb.base === "来";
/** The kana the group 1 rule changes: く in 書く. */
export const lastSound = (verb: Verb) => verb.ending.slice(-1);
/** The kana before the last sound that stay: ある in 歩く has none after the kanji, あ in ある does. */
const keep = (verb: Verb) => verb.ending.slice(0, -1);
/** Group 1 て-form ending by the rule, ignoring exceptions: く → いて. */
export const teByRule = (verb: Verb) => TE_ENDINGS.find((t) => t.from.includes(lastSound(verb)))!.te;

export const forms = (verb: Verb) => FORMS.filter((f) => !verb.skip?.includes(f));

/** The kana after the kanji for one form: 書く → かない's かない. */
export function ending(verb: Verb, form: VerbForm): string {
  const exception = verb.exceptions?.[form];
  if (exception !== undefined) return exception;
  const spec = FORM_SPECS[form];
  if (isSuru(verb)) return spec.suru;
  if (isKuru(verb)) return spec.kuru[1];
  if (verb.group === 2) return keep(verb) + spec.g2!;
  if (form === "dictionary") return verb.ending;
  if (spec.from === "te" || form === "te") {
    const te = verb.exceptions?.te ?? teByRule(verb);
    if (form === "te") return keep(verb) + te;
    return keep(verb) + te.slice(0, -1) + (te.endsWith("で") ? "だ" : "た");
  }
  if (spec.from === "ta") return ending(verb, "ta") + "ら";
  if (form === "causativePassive" && lastSound(verb) === "す") return keep(verb) + "させられる";
  const row = ROW_TABLE[lastSound(verb)];
  if (!row) throw new Error(`not a group 1 ending: ${verb.ending}`);
  return keep(verb) + row[spec.row!] + spec.g1!;
}

/** The reading of the kanji part in one form (only 来 changes). */
export const baseReading = (verb: Verb, form: VerbForm) => (isKuru(verb) ? FORM_SPECS[form].kuru[0] : verb.baseReading);

/** One form with ruby markup: {書|か}かない. */
export function conjugate(verb: Verb, form: VerbForm): string {
  const kana = ending(verb, form);
  return verb.base ? `{${verb.base}|${baseReading(verb, form)}}${kana}` : kana;
}

/** One form all in kana: かかない. */
export const reading = (verb: Verb, form: VerbForm) => baseReading(verb, form) + ending(verb, form);

/** Ruby markup with a different kana ending (for mistakes): {書|か} + きない. */
export const withEnding = (verb: Verb, kana: string, readingOf: VerbForm = "dictionary") =>
  verb.base ? `{${verb.base}|${baseReading(verb, readingOf)}}${kana}` : kana;

/** Other forms that count as right: group 1's long causative-passive (書かせられる). */
export function alternates(verb: Verb, form: VerbForm): string[] {
  if (form === "causativePassive" && verb.group === 1 && lastSound(verb) !== "す" && !verb.exceptions?.[form]) {
    return [withEnding(verb, keep(verb) + ROW_TABLE[lastSound(verb)].a + "せられる")];
  }
  return [];
}

/** The ます-stem (書き), which たい, ましょう, ませんか, 方 and すぎる join on to. */
export function stem(verb: Verb): string {
  return conjugate(verb, "masu").replace(/ます$/, "");
}

const I_ROW = new Set([..."いきぎしじちぢにひびぴみり"]);
const E_ROW = new Set([..."えけげせぜてでねへべぺめれ"]);

/** Which row the sound before a final る is on, for telling group 1 from group 2: 食べる → e. */
export function beforeRu(verb: Verb): Row | null {
  const whole = verb.baseReading + verb.ending;
  if (!whole.endsWith("る") || whole.length < 2) return null;
  const ch = whole.at(-2)!;
  return I_ROW.has(ch) ? "i" : E_ROW.has(ch) ? "e" : null;
}

/** A group 1 verb that ends in いる or える, so it looks like group 2. */
export const looksGroup2 = (verb: Verb) => verb.group === 1 && beforeRu(verb) !== null;

export const verbById = (id: string) => VERBS.find((x) => x.id === id);
