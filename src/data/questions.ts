import type { AxisKey, Letter } from "./types";

export interface Question {
  id: number;
  axis: AxisKey;
  prompt: string;
  optionA: { text: string; letter: Letter };
  optionB: { text: string; letter: Letter };
}

export const QUESTIONS: Question[] = [
  // EI
  {
    id: 1,
    axis: "EI",
    prompt: "サークルやゼミの飲み会。あなたはどちら派？",
    optionA: { text: "初対面の人にもどんどん話しかける", letter: "E" },
    optionB: { text: "気の合う数人とじっくり話す", letter: "I" },
  },
  {
    id: 2,
    axis: "EI",
    prompt: "テスト前日、集中力が上がるのは？",
    optionA: { text: "友達と一緒に勉強する", letter: "E" },
    optionB: { text: "一人で黙々と取り組む", letter: "I" },
  },
  {
    id: 3,
    axis: "EI",
    prompt: "週末の予定が何もない日、まず浮かぶのは？",
    optionA: { text: "誰かを誘って出かけたい", letter: "E" },
    optionB: { text: "家でゆっくり過ごしたい", letter: "I" },
  },
  {
    id: 4,
    axis: "EI",
    prompt: "グループワークで自然とやっている役割は？",
    optionA: { text: "みんなに話を振って場を回す", letter: "E" },
    optionB: { text: "話を聞いて整理・まとめる", letter: "I" },
  },
  {
    id: 5,
    axis: "EI",
    prompt: "長時間人と一緒にいたあと感じるのは？",
    optionA: { text: "もっと話したいくらい元気", letter: "E" },
    optionB: { text: "そろそろ一人になりたい", letter: "I" },
  },
  // SN
  {
    id: 6,
    axis: "SN",
    prompt: "新しいことを学ぶとき重視するのは？",
    optionA: { text: "具体的な手順や実例", letter: "S" },
    optionB: { text: "全体像や背景にある考え方", letter: "N" },
  },
  {
    id: 7,
    axis: "SN",
    prompt: "旅行の計画を立てるなら？",
    optionA: { text: "行程やお店をきっちり調べる", letter: "S" },
    optionB: { text: "大枠だけ決めて現地で楽しむ", letter: "N" },
  },
  {
    id: 8,
    axis: "SN",
    prompt: "友達から相談されたとき、まず考えるのは？",
    optionA: { text: "これまでの事実関係を整理する", letter: "S" },
    optionB: { text: "この先どうなりそうかを想像する", letter: "N" },
  },
  {
    id: 9,
    axis: "SN",
    prompt: "自分の得意なことは？",
    optionA: { text: "経験に基づいて正確に対応すること", letter: "S" },
    optionB: { text: "新しいアイデアを思いつくこと", letter: "N" },
  },
  {
    id: 10,
    axis: "SN",
    prompt: "本や映画で惹かれるのは？",
    optionA: { text: "リアルで現実味のあるストーリー", letter: "S" },
    optionB: { text: "抽象的・比喩的で想像力を刺激される話", letter: "N" },
  },
  // TF
  {
    id: 11,
    axis: "TF",
    prompt: "友達とケンカした後輩に一言かけるなら？",
    optionA: { text: "「何が原因だったか整理しよう」", letter: "T" },
    optionB: { text: "「それはつらかったね」", letter: "F" },
  },
  {
    id: 12,
    axis: "TF",
    prompt: "グループの意見が割れたとき重視するのは？",
    optionA: { text: "どちらが論理的に正しいか", letter: "T" },
    optionB: { text: "全員が納得できるかどうか", letter: "F" },
  },
  {
    id: 13,
    axis: "TF",
    prompt: "後輩にフィードバックするとき、あなたは？",
    optionA: { text: "率直に改善点を伝える", letter: "T" },
    optionB: { text: "気持ちを考えながら伝え方を選ぶ", letter: "F" },
  },
  {
    id: 14,
    axis: "TF",
    prompt: "決断するときに優先するのは？",
    optionA: { text: "客観的なメリット・デメリット", letter: "T" },
    optionB: { text: "自分や周囲がどう感じるか", letter: "F" },
  },
  {
    id: 15,
    axis: "TF",
    prompt: "「正しいけど冷たい」と「優しいけど曖昧」、選ぶなら？",
    optionA: { text: "正しいけど冷たい", letter: "T" },
    optionB: { text: "優しいけど曖昧", letter: "F" },
  },
  // JP
  {
    id: 16,
    axis: "JP",
    prompt: "レポートの締め切りに対して、あなたは？",
    optionA: { text: "早めに終わらせて安心したい", letter: "J" },
    optionB: { text: "締め切り直前に集中して仕上げる", letter: "P" },
  },
  {
    id: 17,
    axis: "JP",
    prompt: "旅行やイベント当日、予定が変わったら？",
    optionA: { text: "少しストレスを感じる", letter: "J" },
    optionB: { text: "むしろ楽しめる", letter: "P" },
  },
  {
    id: 18,
    axis: "JP",
    prompt: "机やデスクトップの状態は？",
    optionA: { text: "きっちり整理整頓されている", letter: "J" },
    optionB: { text: "多少散らかっていても気にならない", letter: "P" },
  },
  {
    id: 19,
    axis: "JP",
    prompt: "就活の進め方として理想なのは？",
    optionA: { text: "スケジュールを立てて計画的に進める", letter: "J" },
    optionB: { text: "気になった企業から自由に動く", letter: "P" },
  },
  {
    id: 20,
    axis: "JP",
    prompt: "選択肢を決めるとき、あなたは？",
    optionA: { text: "早めに決めて次に進みたい", letter: "J" },
    optionB: { text: "ギリギリまで可能性を残しておきたい", letter: "P" },
  },
];
