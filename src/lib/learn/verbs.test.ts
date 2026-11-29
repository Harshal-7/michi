import { toPlain } from "@content/schema";
import { describe, expect, it } from "vitest";

import { checkJa } from "../../../scripts/content/lib/check-ja";
import { checkForm, choices, groupWhy, kanaOf, mistakes, ruleLine, steps } from "./verb-check";
import { LESSONS } from "./verb-lessons";
import { conjugate, FORMS, forms, reading, stem, verbById, VERBS } from "./verbs";

/**
 * Every form of these verbs, written out by hand, in FORMS order: dictionary, ます, ません, ました,
 * ませんでした, ない, なかった, て, た, potential, volitional, ば, たら, command, passive, causative,
 * causative-passive.
 */
const EXPECTED: Record<string, string> = {
  書く: "書く 書きます 書きません 書きました 書きませんでした 書かない 書かなかった 書いて 書いた 書ける 書こう 書けば 書いたら 書け 書かれる 書かせる 書かされる",
  話す: "話す 話します 話しません 話しました 話しませんでした 話さない 話さなかった 話して 話した 話せる 話そう 話せば 話したら 話せ 話される 話させる 話させられる",
  待つ: "待つ 待ちます 待ちません 待ちました 待ちませんでした 待たない 待たなかった 待って 待った 待てる 待とう 待てば 待ったら 待て 待たれる 待たせる 待たされる",
  読む: "読む 読みます 読みません 読みました 読みませんでした 読まない 読まなかった 読んで 読んだ 読める 読もう 読めば 読んだら 読め 読まれる 読ませる 読まされる",
  買う: "買う 買います 買いません 買いました 買いませんでした 買わない 買わなかった 買って 買った 買える 買おう 買えば 買ったら 買え 買われる 買わせる 買わされる",
  帰る: "帰る 帰ります 帰りません 帰りました 帰りませんでした 帰らない 帰らなかった 帰って 帰った 帰れる 帰ろう 帰れば 帰ったら 帰れ 帰られる 帰らせる 帰らされる",
  泳ぐ: "泳ぐ 泳ぎます 泳ぎません 泳ぎました 泳ぎませんでした 泳がない 泳がなかった 泳いで 泳いだ 泳げる 泳ごう 泳げば 泳いだら 泳げ 泳がれる 泳がせる 泳がされる",
  遊ぶ: "遊ぶ 遊びます 遊びません 遊びました 遊びませんでした 遊ばない 遊ばなかった 遊んで 遊んだ 遊べる 遊ぼう 遊べば 遊んだら 遊べ 遊ばれる 遊ばせる 遊ばされる",
  行く: "行く 行きます 行きません 行きました 行きませんでした 行かない 行かなかった 行って 行った 行ける 行こう 行けば 行ったら 行け 行かれる 行かせる 行かされる",
  食べる: "食べる 食べます 食べません 食べました 食べませんでした 食べない 食べなかった 食べて 食べた 食べられる 食べよう 食べれば 食べたら 食べろ 食べられる 食べさせる 食べさせられる",
  見る: "見る 見ます 見ません 見ました 見ませんでした 見ない 見なかった 見て 見た 見られる 見よう 見れば 見たら 見ろ 見られる 見させる 見させられる",
  する: "する します しません しました しませんでした しない しなかった して した できる しよう すれば したら しろ される させる させられる",
  来る: "来る 来ます 来ません 来ました 来ませんでした 来ない 来なかった 来て 来た 来られる 来よう 来れば 来たら 来い 来られる 来させる 来させられる",
  勉強する:
    "勉強する 勉強します 勉強しません 勉強しました 勉強しませんでした 勉強しない 勉強しなかった 勉強して 勉強した 勉強できる 勉強しよう 勉強すれば 勉強したら 勉強しろ 勉強される 勉強させる 勉強させられる",
};

const verb = (id: string) => verbById(id)!;

describe("verb forms", () => {
  it("makes every form right", () => {
    for (const [id, expected] of Object.entries(EXPECTED)) {
      expect(FORMS.map((f) => toPlain(conjugate(verb(id), f))).join(" "), id).toBe(expected);
    }
  });

  it("knows ある's negative is ない and leaves out what it can't do", () => {
    const aru = verb("ある");
    expect(forms(aru).map((f) => toPlain(conjugate(aru, f)))).toEqual([
      "ある",
      "あります",
      "ありません",
      "ありました",
      "ありませんでした",
      "ない",
      "なかった",
      "あって",
      "あった",
      "あれば",
      "あったら",
    ]);
  });

  it("reads 来る as く, き and こ where it should", () => {
    expect(FORMS.map((f) => reading(verb("来る"), f)).join(" ")).toBe(
      "くる きます きません きました きませんでした こない こなかった きて きた こられる こよう くれば きたら こい こられる こさせる こさせられる",
    );
  });

  it("gives the ます-stem", () => {
    expect(["書く", "食べる", "する", "来る"].map((id) => toPlain(stem(verb(id))))).toEqual(["書き", "食べ", "し", "来"]);
  });

  it("makes every form of every verb without throwing, and each verb's id is its dictionary form", () => {
    for (const v of VERBS) {
      expect(toPlain(conjugate(v, "dictionary"))).toBe(v.id);
      for (const f of forms(v)) expect(toPlain(conjugate(v, f)).length, `${v.id} ${f}`).toBeGreaterThan(0);
    }
    expect(new Set(VERBS.map((v) => v.id)).size).toBe(VERBS.length);
  });
});

describe("checking an answer", () => {
  it("takes kana, kanji and romaji", () => {
    for (const typed of ["書かない", "かかない", "kakanai", " かかない "]) expect(checkForm(verb("書く"), "nai", typed).right, typed).toBe(true);
    expect(checkForm(verb("来る"), "nai", "konai").right).toBe(true);
    expect(checkForm(verb("勉強する"), "potential", "べんきょうできる").right).toBe(true);
  });

  it("takes group 1's long causative-passive too", () => {
    expect(checkForm(verb("書く"), "causativePassive", "かかせられる").right).toBe(true);
    expect(checkForm(verb("書く"), "causativePassive", "かかされる").right).toBe(true);
  });

  it.each([
    ["書く", "nai", "かきない", "あ-row"],
    ["書く", "nai", "かくない", "Change the last sound first"],
    ["買う", "nai", "かあない", "わ"],
    ["書く", "te", "かって", "く → いて"],
    ["読む", "ta", "よんた", "だ"],
    ["行く", "te", "いいて", "exception"],
    ["来る", "nai", "くない", "reads こ"],
    ["帰る", "nai", "かえない", "group 1"],
    ["食べる", "nai", "たべらない", "group 2"],
    ["食べる", "nai", "たべるない", "Drop る first"],
    ["する", "nai", "すない", "irregular"],
    ["ある", "nai", "あらない", "just"],
    ["話す", "causativePassive", "はなさされる", "す"],
    ["書く", "nai", "かきます", "ます"],
  ] as const)("says why %s → %s isn't %s", (id, form, typed, why) => {
    const c = checkForm(verb(id), form, typed);
    expect(c.right).toBe(false);
    expect(c.why).toContain(why);
  });

  it("calls 食べれる close", () => {
    const c = checkForm(verb("食べる"), "potential", "たべれる");
    expect(c).toMatchObject({ right: false, near: true });
  });

  it("never offers the right answer as a mistake, and always has four different choices", () => {
    for (const v of VERBS) {
      for (const f of forms(v)) {
        const right = toPlain(conjugate(v, f));
        expect(mistakes(v, f).map((m) => kanaOf(m.text)), `${v.id} ${f}`).not.toContain(kanaOf(conjugate(v, f)));
        const c = choices(v, f, () => 0.5);
        expect(c.options.length, `${v.id} ${f}`).toBe(4);
        expect(new Set(c.options.map(toPlain)).size, `${v.id} ${f}`).toBe(4);
        expect(toPlain(c.options[c.answer])).toBe(right);
      }
    }
  });

  it("shows how a form is made, ending in the answer", () => {
    expect(steps(verb("書く"), "nai").map(toPlain)).toEqual(["書く · group 1", "く → か (あ-row)", "+ ない", "書かない"]);
    expect(steps(verb("食べる"), "te").map(toPlain)).toEqual(["食べる · group 2", "drop る: 食べ", "+ て", "食べて"]);
    expect(steps(verb("書く"), "te").map(toPlain)).toEqual(["書く · group 1", "く → いて", "書いて"]);
    for (const v of VERBS) for (const f of forms(v)) expect(steps(v, f).at(-1)).toBe(conjugate(v, f));
  });
});

describe("the writing", () => {
  it("puts furigana on every kanji", () => {
    const texts = [
      ...VERBS.flatMap((v) => [
        ...(v.note ? [v.note] : []),
        groupWhy(v),
        ...forms(v).flatMap((f) => [conjugate(v, f), ...steps(v, f), ...mistakes(v, f).flatMap((m) => [m.text, m.why])]),
      ]),
      ...LESSONS.flatMap((l) => [l.title, l.use, ...(l.example ? [l.example.ja] : [])]),
      ...FORMS.filter((f) => f !== "dictionary").map(ruleLine),
    ];
    expect([...new Set(texts)].flatMap((t) => checkJa(t).map((p) => `${p} ← ${t}`))).toEqual([]);
  });
});
