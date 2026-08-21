import type { Platform } from "../types";

export interface TagOption {
  label: string;
  tip: string;
  highRetention?: boolean;
}

export const PLATFORMS: Platform[] = [
  "YouTubeショート",
  "YouTube長尺",
  "TikTok",
  "Instagramリール",
  "X(旧Twitter)動画",
  "その他",
];

export const HOOK_TYPES: TagOption[] = [
  { label: "疑問提起型", tip: "「なぜ○○なのか?」で視聴者の答えを知りたい欲求を刺激する" },
  { label: "衝撃映像型", tip: "冒頭でインパクトのある結果・映像を見せて目を止めさせる", highRetention: true },
  { label: "共感あるある型", tip: "「これあるある」と思わせて自分ごと化させる" },
  { label: "数字インパクト型", tip: "「99%が知らない」「たった3日で」など数字で興味を引く" },
  { label: "ビフォーアフター型", tip: "変化の結果を先に見せて「どうやって?」を引き出す", highRetention: true },
  { label: "警告・注意喚起型", tip: "「絶対にやってはいけない」で損失回避欲求に訴える" },
  { label: "リスト予告型", tip: "「今日は3つ紹介します」で最後まで見る理由を先に提示する" },
  { label: "ストーリー導入型", tip: "「先週こんなことがあって」と物語で引き込む" },
];

export const STRUCTURE_TYPES: TagOption[] = [
  { label: "起承転結オチ型", tip: "王道の展開で最後に意外性のあるオチをつける" },
  { label: "ループ構造型", tip: "最後が冒頭に繋がる作りでリピート視聴・完全視聴率を伸ばす", highRetention: true },
  { label: "チュートリアル型", tip: "手順を順番に見せる実用系構成" },
  { label: "リスト紹介型", tip: "◯選形式でテンポよく複数の情報を提示する" },
  { label: "ビフォーアフター実演型", tip: "課題→実演→変化の結果を見せる", highRetention: true },
  { label: "ドラマ・寸劇型", tip: "小芝居やあるあるシチュエーションで感情移入させる" },
  { label: "Q&A解説型", tip: "疑問に対して結論から先に答えていく構成" },
];

export const EMOTION_TAGS: TagOption[] = [
  { label: "驚き", tip: "予想を裏切る展開・数字で驚かせる" },
  { label: "共感", tip: "「わかる」と思わせて自分ごと化させる" },
  { label: "笑い", tip: "ユーモアでシェアされやすくする" },
  { label: "感動", tip: "ストーリーで感情を動かし保存・シェアを誘発する" },
  { label: "怒り・義憤", tip: "「これはおかしい」という気持ちを代弁しコメントを誘発する" },
  { label: "好奇心", tip: "「その先が知りたい」という欲求を煽る" },
  { label: "憧れ", tip: "理想の姿を見せてフォロー動機を作る" },
  { label: "安心・癒し", tip: "落ち着いたトーンでリピート視聴を促す" },
];

export const CTA_TYPES: TagOption[] = [
  { label: "コメント誘導質問", tip: "「あなたはどっち?」などコメントを誘発する問いかけ" },
  { label: "保存を促す", tip: "「保存して後で見返して」で保存数を伸ばす" },
  { label: "フォロー訴求", tip: "「続きはフォローして待ってて」でフォロー動機を作る" },
  { label: "シリーズ化予告", tip: "「次回は◯◯やります」で次回視聴を予約させる" },
  { label: "シェア煽り", tip: "「当てはまる人はタグ付けして送って」でシェアを誘発する" },
  { label: "プロフィールリンク誘導", tip: "プロフィールの詳細情報やリンクへ誘導する" },
];

export const CAPTION_STYLES: TagOption[] = [
  { label: "大きめゴシック字幕", tip: "太く大きい字幕で無音視聴でも内容が伝わる" },
  { label: "要点だけの短文テロップ", tip: "セリフを要約した短文でテンポを保つ" },
  { label: "全文字幕", tip: "話している内容を逐一字幕化し離脱を防ぐ" },
  { label: "絵文字多用", tip: "絵文字で感情や強調ポイントを視覚的に伝える" },
  { label: "色分け強調", tip: "重要ワードだけ色や背景を変えて目立たせる" },
];

export const SOUND_TYPES: TagOption[] = [
  { label: "トレンド音源", tip: "流行の音源を使いレコメンドに乗りやすくする" },
  { label: "オリジナルBGM", tip: "世界観に合わせた独自のBGMで差別化する" },
  { label: "ナレーションのみ(BGM控えめ)", tip: "情報の聞き取りやすさを優先する" },
  { label: "無音・環境音のみ", tip: "リアルさや没入感を優先する" },
];
