import type { TypeCode } from "./types";

export interface Student {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  university: string;
  grade: string;
  contact: string;
  desired_industries: string[];
  type_code: TypeCode;
  phase: string;
  notes: string;
}

export type NewStudent = Pick<
  Student,
  "name" | "university" | "grade" | "contact" | "desired_industries" | "type_code"
>;

export const GRADE_OPTIONS: string[] = [
  "学部1年",
  "学部2年",
  "学部3年",
  "学部4年",
  "修士1年",
  "修士2年",
  "博士課程",
  "既卒",
  "その他",
];

export const INDUSTRY_OPTIONS: string[] = [
  "コンサルティング",
  "IT・Web",
  "商社",
  "金融",
  "メーカー・製造",
  "広告・マーケティング",
  "人材",
  "教育",
  "医療・福祉",
  "小売・サービス",
  "不動産",
  "マスコミ・出版",
  "公務員・インフラ",
  "物流",
  "エンタメ・イベント",
  "観光・ホテル",
  "スタートアップ",
  "NPO・公共",
  "まだ決めていない",
];

// 面談・送客の進捗フェーズ（左が初期状態、右にいくほど進捗）
export const PHASE_OPTIONS: string[] = [
  "診断済み",
  "面談調整中",
  "面談済み",
  "企業紹介中",
  "送客済み",
  "内定・成約",
  "保留",
  "辞退",
];

export const DEFAULT_PHASE = PHASE_OPTIONS[0];
