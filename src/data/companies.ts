export interface Company {
  id: string;
  name: string;
  industry: string;
  catchcopy: string;
  tags: string[];
}

// NOTE: モックデータ。実運用では提携企業DB / API から取得する想定。
export const COMPANIES: Company[] = [
  { id: "c1", name: "ノヴァコンサルティング", industry: "コンサルティング", catchcopy: "戦略から実行まで併走する少数精鋭ファーム", tags: ["コンサルティング", "経営企画", "戦略コンサルタント"] },
  { id: "c2", name: "ブルームIT", industry: "IT・システム", catchcopy: "自社プロダクトを持つ成長中のSaaS企業", tags: ["IT・Web", "IT・システム", "エンジニア", "データサイエンティスト"] },
  { id: "c3", name: "サンライズ商事", industry: "商社", catchcopy: "食品から機械まで幅広く扱う中堅専門商社", tags: ["商社", "営業", "総合職"] },
  { id: "c4", name: "みらい銀行", industry: "金融", catchcopy: "地域に根ざしながらDXを推進する金融機関", tags: ["金融", "経理・財務", "総合職"] },
  { id: "c5", name: "テラス広告", industry: "広告・マーケティング", catchcopy: "企画からクリエイティブまで一気通貫の広告代理店", tags: ["広告・マーケティング", "企画", "マーケティング", "広報・PR"] },
  { id: "c6", name: "ヒューマンブリッジ", industry: "人材", catchcopy: "企業と学生をつなぐキャリア支援サービス", tags: ["人材", "人事", "カスタマーサクセス"] },
  { id: "c7", name: "greenfield教育研究所", industry: "教育", catchcopy: "探究学習プログラムを全国の学校に提供", tags: ["教育", "人事", "編集・ライター"] },
  { id: "c8", name: "ケアウェル", industry: "医療・福祉", catchcopy: "地域密着の介護・福祉サービス運営", tags: ["医療・福祉", "看護・介護職", "カスタマーサポート"] },
  { id: "c9", name: "スカイパーツ製作所", industry: "メーカー・製造", catchcopy: "航空部品も手がける精密機械メーカー", tags: ["メーカー・製造", "製造", "生産管理", "生産技術", "品質管理"] },
  { id: "c10", name: "ロジテック運輸", industry: "物流", catchcopy: "AIを活用した配送網を持つ物流企業", tags: ["物流", "運輸", "施工管理"] },
  { id: "c11", name: "アトリエノート", industry: "クリエイティブ", catchcopy: "ブランディングとデザインに強い制作会社", tags: ["クリエイティブ", "デザイナー", "クリエイター職"] },
  { id: "c12", name: "ステージエンタテインメント", industry: "エンタメ・イベント", catchcopy: "音楽・スポーツイベントの企画運営会社", tags: ["エンタメ・イベント", "イベント運営", "イベント企画"] },
  { id: "c13", name: "フォルテ不動産", industry: "不動産", catchcopy: "都市開発から仲介まで手がける総合不動産", tags: ["不動産", "営業", "販売"] },
  { id: "c14", name: "コンパスNPO", industry: "NPO・公共", catchcopy: "地域課題の解決に取り組む非営利団体", tags: ["NPO・公共", "公務員・インフラ", "企画"] },
  { id: "c15", name: "ベルフラワーホテルズ", industry: "観光・ホテル", catchcopy: "全国に展開するラグジュアリーホテルチェーン", tags: ["観光・ホテル", "接客・販売", "ブライダル・観光", "販売・接客"] },
  { id: "c16", name: "ネクストスタートアップス", industry: "スタートアップ", catchcopy: "急成長中のシード期スタートアップ", tags: ["スタートアップ", "新規事業", "事業開発"] },
];

export function matchCompanies(industries: string[], roles: string[], limit = 4): Company[] {
  const keywords = new Set([...industries, ...roles]);
  const scored = COMPANIES.map((company) => {
    const score = company.tags.filter((tag) => keywords.has(tag)).length;
    return { company, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const withScore = scored.filter((s) => s.score > 0);
  const pool = withScore.length > 0 ? withScore : scored;
  return pool.slice(0, limit).map((s) => s.company);
}
