import type {
  AnalysisReport,
  GenerateInput,
  GeneratedPlan,
  Platform,
  StructureStep,
} from "../types";
import { CTA_TYPES, EMOTION_TAGS, HOOK_TYPES, STRUCTURE_TYPES } from "../data/tagOptions";

const DEFAULT_HOOKS = ["衝撃映像型", "疑問提起型", "数字インパクト型"];
const DEFAULT_STRUCTURES = ["ビフォーアフター実演型", "ループ構造型", "リスト紹介型"];
const DEFAULT_EMOTIONS = ["驚き", "好奇心"];
const DEFAULT_CTA = "コメント誘導質問";

function pickTop(labels: string[], fallback: string[], count: number): string[] {
  const merged = [...labels, ...fallback.filter((f) => !labels.includes(f))];
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    result.push(merged[i % merged.length]);
  }
  return result;
}

function aspectRatioFor(platform: Platform): string {
  if (platform === "YouTube長尺" || platform === "X(旧Twitter)動画") return "16:9(横型)";
  return "9:16(縦型ショート)";
}

const TITLE_TEMPLATES: ((genre: string, hook: string) => string)[] = [
  (g) => `【保存版】${g}で9割の人がやっている間違い3選`,
  (g) => `${g}を1週間本気でやった結果がヤバすぎた`,
  (g) => `なぜ${g}のプロは"あえて"○○をしないのか`,
  (g) => `${g}初心者が絶対に知らないと損する事実`,
  (g) => `たった3分で${g}が変わる裏ワザ`,
  (g) => `${g}、これやってる人まだいるの?`,
  (g, h) => (h === "警告・注意喚起型" ? `${g}で絶対にやってはいけないNG行動` : `${g}で結果が出る人と出ない人の違い`),
  (g) => `99%が誤解している${g}の真実`,
  (g) => `${g}のプロが本当は教えたくない話`,
];

const HOOK_SCRIPT_TEMPLATES: Record<string, (genre: string, tone: string) => string> = {
  疑問提起型: (g, t) =>
    `冒頭0〜3秒: カメラ目線で「なぜ${g}でうまくいかないのか、知っていますか?」とテロップ＋${t}な口調で問いかける。すぐに答えを言わず「この動画の最後で分かります」で引きを作る。`,
  衝撃映像型: (g, t) =>
    `冒頭0〜3秒: ${g}の"結果"や"変化"を最初に見せる(ビフォーアフターの一瞬・驚きの数字など)。テロップは大きく1行、${t}なテンションで畳み掛ける。`,
  共感あるある型: (g, t) =>
    `冒頭0〜3秒: 「${g}あるある」を寸劇風に見せて「これ、私だ...」と思わせる。${t}な表情・リアクションを強めに演出する。`,
  数字インパクト型: (g) =>
    `冒頭0〜3秒: 「${g}で成果を出した人の共通点、実は"たった1つ"」など具体的な数字をテロップで強調して提示する。`,
  ビフォーアフター型: (g) =>
    `冒頭0〜3秒: ${g}のビフォー(課題がある状態)とアフター(理想の結果)を数秒で交互に見せ、「どうやって?」を視聴者に思わせる。`,
  警告・注意喚起型: (g) =>
    `冒頭0〜3秒: 「${g}で絶対にやってはいけないこと」と赤文字テロップで警告し、失敗している側の映像を見せる。`,
  リスト予告型: (g) =>
    `冒頭0〜3秒: 「${g}で今日紹介するのは3つ」と指を立てながら予告し、最後まで見る理由を先に提示する。`,
  ストーリー導入型: (g) =>
    `冒頭0〜3秒: 「先週、${g}でこんなことがあって」と実体験を語り出す形で自然に引き込む。`,
};

const STRUCTURE_TEMPLATES: Record<string, (genre: string) => StructureStep[]> = {
  起承転結オチ型: (g) => [
    { label: "起(フック)", detail: `${g}に関する意外な事実や結果を提示` },
    { label: "承(共感)", detail: "視聴者が抱える悩み・あるあるを言語化する" },
    { label: "転(核心)", detail: "実は解決策/意外な真実があることを明かす" },
    { label: "結(オチ+CTA)", detail: "軽いオチで締めつつコメント・保存を促す" },
  ],
  ループ構造型: (g) => [
    { label: "フック", detail: `${g}の結果を先出しし、冒頭のセリフを最後にもう一度使う伏線を張る` },
    { label: "本編", detail: "過程・手順・理由を展開する" },
    { label: "着地", detail: "冒頭と同じカット/セリフに戻して自然にループさせる" },
    { label: "CTA", detail: "「気づいたらもう1回見ちゃう」設計を活かしフォローを促す" },
  ],
  チュートリアル型: (g) => [
    { label: "課題提示", detail: `${g}でよくあるつまずきポイントを提示` },
    { label: "手順1〜3", detail: "テンポよく手順をテロップ+実演で見せる" },
    { label: "結果", detail: "手順を実行した後の変化を見せる" },
    { label: "CTA", detail: "保存してあとで実践できるよう促す" },
  ],
  リスト紹介型: (g) => [
    { label: "予告", detail: `${g}に関するTIPSを◯個紹介すると宣言` },
    { label: "TIPS1〜3", detail: "1つずつテンポよく、各TIPSの最後に一言まとめを入れる" },
    { label: "総まとめ", detail: "全体を一言で振り返る" },
    { label: "CTA", detail: "「保存版なので保存してね」で保存を狙う" },
  ],
  ビフォーアフター実演型: (g) => [
    { label: "ビフォー提示", detail: `${g}における課題・失敗している状態を見せる` },
    { label: "実演", detail: "改善方法・行動を実演する" },
    { label: "アフター提示", detail: "変化した結果を見せる" },
    { label: "CTA", detail: "「私もやってみたいと思ったらコメントで教えて」" },
  ],
  "ドラマ・寸劇型": (g) => [
    { label: "シチュエーション導入", detail: `${g}にまつわるあるあるシーンを寸劇で見せる` },
    { label: "感情の山場", detail: "共感や怒りなど感情のピークを作る" },
    { label: "解決/オチ", detail: "解決策や意外なオチを提示する" },
    { label: "CTA", detail: "似た経験がある人にコメントを促す" },
  ],
  "Q&A解説型": (g) => [
    { label: "質問提示", detail: `${g}に関するよくある疑問を提示` },
    { label: "結論ファースト", detail: "先に結論・答えを一言で言い切る" },
    { label: "理由・解説", detail: "根拠や背景をテンポよく解説する" },
    { label: "CTA", detail: "「他に知りたいことがあればコメントで」" },
  ],
};

function narrationDraft(genre: string, hook: string, structure: string, tone: string, audience: string): string {
  const hookLine = HOOK_SCRIPT_TEMPLATES[hook]?.(genre, tone) ?? `${genre}についての意外な事実から入る。`;
  const steps = STRUCTURE_TEMPLATES[structure]?.(genre) ?? [];
  const body = steps.map((s, i) => `${i + 1}. ${s.label}: ${s.detail}`).join("\n");
  return [
    `【ターゲット】${audience || "設定なし(汎用)"}`,
    `【トーン】${tone || "テンポよく明るいトーン"}`,
    "",
    "■ 冒頭フック",
    hookLine,
    "",
    "■ 本編構成",
    body,
  ].join("\n");
}

function buildVideoPrompt(input: GenerateInput, hook: string, structure: string, emotions: string[], cta: string): string {
  const hookTip = HOOK_TYPES.find((h) => h.label === hook)?.tip ?? "";
  const structureTip = STRUCTURE_TYPES.find((s) => s.label === structure)?.tip ?? "";
  const steps = STRUCTURE_TEMPLATES[structure]?.(input.genre) ?? [];
  const sceneList = steps
    .map((s, i) => `  ${i + 1}. [${s.label}] ${s.detail}`)
    .join("\n");

  return [
    "# 動画生成AI向けプロンプト",
    `ジャンル: ${input.genre}`,
    `想定プラットフォーム: ${input.platform}(アスペクト比 ${aspectRatioFor(input.platform)})`,
    `尺: 約${input.durationSec}秒`,
    `ターゲット視聴者: ${input.targetAudience || "指定なし"}`,
    `トーン/雰囲気: ${input.tone || "テンポよく明るいトーン"}`,
    "",
    `冒頭フック手法: ${hook}(${hookTip})`,
    `構成タイプ: ${structure}(${structureTip})`,
    `感情トリガー: ${emotions.join("・")}`,
    `CTA(締めの行動喚起): ${cta}`,
    "",
    "シーン構成:",
    sceneList,
    "",
    "テロップ指示: 話し言葉を要約した短文テロップを画面下部に大きめゴシック体で表示。重要ワードは色を変えて強調。",
    "音・BGM指示: テンポの良いトレンド寄りのBGMを使用し、フック部分は無音や効果音でメリハリをつける。",
    "編集指示: カット割りは2〜4秒間隔でテンポよく。冒頭3秒は特にカットを速める。",
  ].join("\n");
}

function thumbnailIdeas(genre: string, titles: string[]): string[] {
  return [
    `文字要素: 「${titles[0] ?? genre}」を大きく1〜2行で配置し、背景はビフォーアフターの片方を大きく見せる`,
    `表情訴求: 驚き・困惑などオーバーなリアクション顔をアップで配置し、視線誘導で文字に注目させる`,
    `数字強調: 具体的な数字(効果・期間・件数など)を大きな書体で目立たせ、信頼感と具体性を出す`,
  ];
}

function captionAndHashtags(genre: string, cta: string): string {
  const base = genre.replace(/[\s　]+/g, "");
  const hashtags = [
    `#${base}`,
    `#${base}好きな人と繋がりたい`,
    "#バズれ",
    "#知らないと損",
    "#保存推奨",
  ];
  const ctaLine =
    cta === "コメント誘導質問"
      ? "あなたはどう思う?コメントで教えてください👇"
      : cta === "保存を促す"
        ? "後で見返せるように保存推奨です📌"
        : cta === "フォロー訴求"
          ? "続きはフォローして待っててください🔔"
          : cta === "シリーズ化予告"
            ? "次回はさらに深掘りします、お楽しみに"
            : "当てはまる人はシェアしてね";
  return [`${genre}について今日はこれ。${ctaLine}`, "", hashtags.join(" ")].join("\n");
}

export function generatePlans(input: GenerateInput, report: AnalysisReport): GeneratedPlan[] {
  const hookLabels = pickTop(
    report.topHookTypes.map((h) => h.label),
    DEFAULT_HOOKS,
    3,
  );
  const structureLabels = pickTop(
    report.topStructureTypes.map((s) => s.label),
    DEFAULT_STRUCTURES,
    3,
  );
  const emotionPool = report.topEmotionTags.length
    ? report.topEmotionTags.map((e) => e.label)
    : DEFAULT_EMOTIONS;
  const ctaLabel = report.topCtaTypes[0]?.label ?? DEFAULT_CTA;

  return hookLabels.map((hook, i) => {
    const structure = structureLabels[i];
    const emotions = pickTop(emotionPool, EMOTION_TAGS.map((e) => e.label), 2);
    const cta = i === 0 ? ctaLabel : (CTA_TYPES[(i + 1) % CTA_TYPES.length]?.label ?? ctaLabel);

    const titleOptions = TITLE_TEMPLATES.slice(i * 3, i * 3 + 3).map((fn) => fn(input.genre, hook));
    const structureSteps = STRUCTURE_TEMPLATES[structure]?.(input.genre) ?? [];

    return {
      id: `plan-${i}-${hook}`,
      hookTypeLabel: hook,
      structureTypeLabel: structure,
      titleOptions: titleOptions.length ? titleOptions : [`${input.genre}についての企画案${i + 1}`],
      hookScript: HOOK_SCRIPT_TEMPLATES[hook]?.(input.genre, input.tone || "テンポよく明るい") ?? "",
      structureSteps,
      videoPrompt: buildVideoPrompt(input, hook, structure, emotions, cta),
      narrationDraft: narrationDraft(input.genre, hook, structure, input.tone, input.targetAudience),
      thumbnailIdeas: thumbnailIdeas(input.genre, titleOptions),
      captionAndHashtags: captionAndHashtags(input.genre, cta),
    };
  });
}
