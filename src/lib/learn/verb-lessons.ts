/**
 * The verb path: the groups first, then one form at a time from N5 to N3, each with a short
 * practice, and a mixed round at the end of each level. Order: ます and ない back to back (both are
 * the row shift: the い-row, then the あ-row), then て and た as a pair; N4 adds the え- and お-row
 * forms, たら, then passive and causative; N3 the causative-passive.
 */
import { isVerbForm, type Verb, type VerbForm, type VerbLevel, VERBS } from "./verbs";

export type PathLevel = "N5" | "N4" | "N3";
export const PATH_LEVELS: PathLevel[] = ["N5", "N4", "N3"];

/** What a practice question asks: one form, or (in the Groups lesson) the verb's group. */
export type Ask = VerbForm | "group";
export const isAsk = (s: string): s is Ask => s === "group" || isVerbForm(s);

export type Picture = "groups" | "row" | "song" | "from-te" | "from-ta" | "mix";

export type VerbLesson = {
  id: string;
  level: PathLevel;
  /** Ruby markup. */
  title: string;
  /** The English name, short. */
  sub: string;
  /** What practice asks. */
  asks: Ask[];
  /** What it's for and what grammar it feeds, ruby markup. */
  use: string;
  /** An example sentence (ruby markup) and its English. */
  example?: { ja: string; en: string };
  picture: Picture;
  /** The kana on its round tile. */
  glyph: string;
  /** Practice draws verbs up to this level. */
  verbs: VerbLevel;
};

const N5_FORMS: Ask[] = ["masu", "masen", "mashita", "nai", "nakatta", "te", "ta"];
const N4_FORMS: Ask[] = ["potential", "volitional", "ba", "tara", "imperative", "passive", "causative"];

export const LESSONS: VerbLesson[] = [
  {
    id: "groups",
    glyph: "123",
    level: "N5",
    title: "The three groups",
    sub: "spot the group first",
    asks: ["group"],
    use: "Every form starts from the dictionary form, and how it changes depends on the verb's group. Most verbs are group 1; group 2 verbs end in いる or える; する and {来|く}る are the only irregulars.",
    picture: "groups",
    verbs: "N5",
  },
  {
    id: "masu",
    glyph: "ます",
    level: "N5",
    title: "ます",
    sub: "polite",
    asks: ["masu", "masen", "mashita", "masendeshita"],
    use: "Polite present and future, for people you don't know well. The stem before ます also takes ません (don't), ました (did), ませんでした (didn't), たい (want to) and ましょう (let's).",
    example: { ja: "{毎朝|まいあさ}コーヒーを{飲|の}みます。", en: "I drink coffee every morning." },
    picture: "row",
    verbs: "N5",
  },
  {
    id: "nai",
    glyph: "ない",
    level: "N5",
    title: "ない",
    sub: "plain negative",
    asks: ["nai", "nakatta"],
    use: "Plain “don't”, with friends and in writing. なかった is “didn't”. It also starts ないでください (please don't) and なければならない (must).",
    example: { ja: "{今日|きょう}は{何|なに}も{買|か}わない。", en: "I'm not buying anything today." },
    picture: "row",
    verbs: "N5",
  },
  {
    id: "te",
    glyph: "て",
    level: "N5",
    title: "て",
    sub: "joining form",
    asks: ["te"],
    use: "Joins actions (and then…) and makes requests. てください (please), ている (is doing), てもいい (may) and てから (after) all start here.",
    example: { ja: "ちょっと{待|ま}ってください。", en: "Please wait a moment." },
    picture: "song",
    verbs: "N5",
  },
  {
    id: "ta",
    glyph: "た",
    level: "N5",
    title: "た",
    sub: "plain past",
    asks: ["ta"],
    use: "Plain past: “did”. Make the て-form, then change て to た and で to だ. It starts たことがある (have done before) and たほうがいい (had better).",
    example: { ja: "{昨日|きのう}{映画|えいが}を{見|み}た。", en: "I watched a film yesterday." },
    picture: "from-te",
    verbs: "N5",
  },
  {
    id: "n5-mix",
    glyph: "五",
    level: "N5",
    title: "N5 mix",
    sub: "all the N5 forms",
    asks: N5_FORMS,
    use: "ます, ない, て and た mixed, the way they turn up in real sentences.",
    picture: "mix",
    verbs: "N5",
  },
  {
    id: "potential",
    glyph: "える",
    level: "N4",
    title: "Potential",
    sub: "can do",
    asks: ["potential"],
    use: "“Can do”. Group 1 joins the え-row and adds る; group 2 adds られる; する becomes できる. The result is a group 2 verb itself.",
    example: { ja: "{日本語|にほんご}が{少|すこ}し{話|はな}せる。", en: "I can speak a little Japanese." },
    picture: "row",
    verbs: "N4",
  },
  {
    id: "volitional",
    glyph: "よう",
    level: "N4",
    title: "Volitional",
    sub: "let's, I'll",
    asks: ["volitional"],
    use: "Plain “let's” and “I'll”: the casual ましょう. With と{思|おも}う it's “I'm thinking of doing”.",
    example: { ja: "{一緒|いっしょ}に{帰|かえ}ろう。", en: "Let's go home together." },
    picture: "row",
    verbs: "N4",
  },
  {
    id: "ba",
    glyph: "ば",
    level: "N4",
    title: "ば",
    sub: "if",
    asks: ["ba"],
    use: "“If”, with the weight on the condition: if you do this, that follows. Group 1 joins the え-row and adds ば; group 2 adds れば.",
    example: { ja: "{急|いそ}げば{間|ま}に{合|あ}う。", en: "If you hurry, you'll make it." },
    picture: "row",
    verbs: "N4",
  },
  {
    id: "tara",
    glyph: "たら",
    level: "N4",
    title: "たら",
    sub: "if, when",
    asks: ["tara"],
    use: "The everyday “if” or “when”. Make the た-form and add ら, for every verb.",
    example: { ja: "{家|いえ}に{着|つ}いたら{電話|でんわ}して。", en: "Call me when you get home." },
    picture: "from-ta",
    verbs: "N4",
  },
  {
    id: "imperative",
    glyph: "ろ",
    level: "N4",
    title: "Command",
    sub: "do it!",
    asks: ["imperative"],
    use: "A blunt order, heard on signs, from coaches and in anime. Know it when you hear it; to ask someone, use てください.",
    example: { ja: "{止|と}まれ", en: "Stop (on a road sign)." },
    picture: "row",
    verbs: "N4",
  },
  {
    id: "passive",
    glyph: "れる",
    level: "N4",
    title: "Passive",
    sub: "is done (to)",
    asks: ["passive"],
    use: "Something is done, often to you: “I was told”, “it was built”. Group 1 joins the あ-row and adds れる; group 2 adds られる, which looks just like its potential.",
    example: { ja: "{先生|せんせい}に{名前|なまえ}を{呼|よ}ばれた。", en: "The teacher called my name." },
    picture: "row",
    verbs: "N4",
  },
  {
    id: "causative",
    glyph: "せる",
    level: "N4",
    title: "Causative",
    sub: "make, let",
    asks: ["causative"],
    use: "Make or let someone do something. Group 1 joins the あ-row and adds せる; group 2 adds させる.",
    example: { ja: "{子供|こども}に{野菜|やさい}を{食|た}べさせる。", en: "I make the kids eat vegetables." },
    picture: "row",
    verbs: "N4",
  },
  {
    id: "n4-mix",
    glyph: "四",
    level: "N4",
    title: "N4 mix",
    sub: "all the N4 forms",
    asks: N4_FORMS,
    use: "Potential, volitional, ば, たら, command, passive and causative mixed. Watch group 2: potential and passive look the same.",
    picture: "mix",
    verbs: "N4",
  },
  {
    id: "causative-passive",
    glyph: "される",
    level: "N3",
    title: "Causative-passive",
    sub: "be made to",
    asks: ["causativePassive"],
    use: "Be made to do something you didn't want to. Group 1 usually takes the short あ-row + される (the long せられる counts too), except verbs ending in す; group 2 adds させられる.",
    example: { ja: "{母|はは}に{部屋|へや}を{片付|かたづ}けさせられた。", en: "My mum made me tidy my room." },
    picture: "row",
    verbs: "N4",
  },
  {
    id: "n3-mix",
    glyph: "三",
    level: "N3",
    title: "N3 mix",
    sub: "every form",
    asks: [...N5_FORMS, ...N4_FORMS, "causativePassive"],
    use: "Every form so far, mixed: the review before a mock test.",
    picture: "mix",
    verbs: "N4",
  },
];

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);

// ---------------------------------------------------------------------------
// Progress

export type PairProgress = { right: number; wrong: number; lastRight: boolean; lastAt: string };
/** Keyed by `pairKey`. */
export type VerbProgress = Record<string, PairProgress>;
export const pairKey = (verb: string, ask: Ask | string) => `${verb}|${ask}`;

const LEVEL_RANK: Record<VerbLevel, number> = { N5: 0, N4: 1 };
export const lessonVerbs = (lesson: VerbLesson): Verb[] => VERBS.filter((v) => LEVEL_RANK[v.level] <= LEVEL_RANK[lesson.verbs]);

/** One practice question. */
export type Question = { verb: Verb; ask: Ask };

/** Every question a lesson can ask: its verbs × its forms, less forms a verb skips. */
export function lessonQuestions(lesson: VerbLesson): Question[] {
  return lessonVerbs(lesson).flatMap((verb) => lesson.asks.filter((a) => a === "group" || !verb.skip?.includes(a)).map((ask) => ({ verb, ask })));
}

function shuffle<T>(list: T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const RUN_LENGTH = 10;

/**
 * A run of questions: the ones missed last time first, then ones never asked, then the rest,
 * shuffled within each, with no verb twice (unless the lesson has too few verbs).
 */
export function buildRun(lesson: VerbLesson, progress: VerbProgress, random: () => number = Math.random, length = RUN_LENGTH): Question[] {
  const all = shuffle(lessonQuestions(lesson), random);
  const tier = (q: Question) => {
    const p = progress[pairKey(q.verb.id, q.ask)];
    return !p ? 1 : p.lastRight ? 2 : 0;
  };
  const sorted = [...all].sort((a, b) => tier(a) - tier(b));
  const run: Question[] = [];
  const seen = new Set<string>();
  for (const q of sorted) {
    if (run.length >= length) break;
    if (seen.has(q.verb.id)) continue;
    seen.add(q.verb.id);
    run.push(q);
  }
  for (const q of sorted) {
    if (run.length >= length) break;
    if (!run.includes(q)) run.push(q);
  }
  return shuffle(run, random);
}

export type LessonState = "new" | "practising" | "solid";
export const SOLID_OF = 10;
export const SOLID_RIGHT = 9;

/** Where you are with a lesson: solid when 9 of your last 10 answers in it were right. */
export function lessonStatus(lesson: VerbLesson, progress: VerbProgress): { state: LessonState; recentRight: number; recent: number; seen: number; total: number } {
  const questions = lessonQuestions(lesson);
  const answered = questions.map((q) => progress[pairKey(q.verb.id, q.ask)]).filter((p): p is PairProgress => !!p);
  const recent = [...answered].sort((a, b) => b.lastAt.localeCompare(a.lastAt)).slice(0, SOLID_OF);
  const recentRight = recent.filter((p) => p.lastRight).length;
  const state: LessonState = answered.length === 0 ? "new" : recent.length >= SOLID_OF && recentRight >= SOLID_RIGHT ? "solid" : "practising";
  return { state, recentRight, recent: recent.length, seen: answered.length, total: questions.length };
}

/** The first lesson on the path that isn't solid yet. */
export function nextLesson(progress: VerbProgress): VerbLesson | null {
  return LESSONS.find((l) => lessonStatus(l, progress).state !== "solid") ?? null;
}
