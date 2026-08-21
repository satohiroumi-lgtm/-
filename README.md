# ShukatsuType（就活タイプ診断）

学生を企業に送客するための、MBTI風の就活タイプ診断Webアプリです。
20問の質問に答えると16種類の「就活キャラクター」のいずれかが診断され、
就活に必要な情報（強み・注意点・向いている業界職種・面接での立ち回りのコツ）と、
相性の良さそうな企業がまとめて表示されます。

診断の最後には学生プロフィール（名前・大学・学年・連絡先・志望業界）を入力してもらい、
Supabaseに保存。管理者（あなた）専用のダッシュボードで、学生の状況を一覧管理しながら
面談・送客を進められます。

## 主な機能

### 学生向け診断アプリ

- **診断クイズ**：4軸（力の源 / 情報の捉え方 / 意思決定の軸 / 進め方）× 各5問、計20問の二択形式
- **16タイプのキャラクター診断**：MBTIの4軸をベースにした就活向けタイプ分類。各タイプに動物モチーフのキャラクター（名前・キャッチコピー・カラーテーマ）を用意し、学生が親しみを持てるようにしています
- **就活情報の一覧化**：タイプごとに「強み」「気をつけたいこと」「向いている業界・職種」「面接で活きる立ち回りのコツ」を表示
- **プロフィール入力**：診断結果を見る直前に、名前・大学・学年・連絡先・志望業界を入力してもらい、管理側のデータとして保存
- **企業マッチング（送客導線）**：診断タイプの業界・職種タグをもとに、相性の良さそうな企業をピックアップして表示し、「企業詳細を見る」から送客する導線を用意（現在はモックデータ）

### 管理者向けダッシュボード（`/#/admin`）

- ログイン制（Supabase Auth）。あなた専用のメールアドレスのみアクセス可能
- 診断を受けた学生を一覧表示：**名前・大学・学年・診断タイプ・志望業界・フェーズ・登録日**
- 名前／大学／業界でのキーワード検索、フェーズによる絞り込み
- 学生をクリックすると詳細モーダルを表示し、**フェーズ**（診断済み → 面談調整中 → 面談済み → 企業紹介中 → 送客済み → 内定・成約 / 保留 / 辞退）と**面談メモ**を編集・保存可能

## 技術構成

- Vite + React + TypeScript
- Tailwind CSS v4（`@tailwindcss/vite`）
- React Router（`HashRouter`）で `/`（学生向け）と `/admin`（管理者向け）を分離
- Supabase（Postgres + Auth）でデータ保存・管理者認証・Row Level Security によるアクセス制御
- キャラクターアバターはSVG＋絵文字で生成（画像アセット不要）

## ディレクトリ構成

```
src/
  data/
    types.ts        # 16タイプの定義（診断結果の中身）
    questions.ts     # 診断の質問20問
    companies.ts      # マッチング用の企業モックデータ・マッチングロジック
    students.ts        # 学生データの型・学年/業界/フェーズの選択肢
  lib/
    supabase.ts         # Supabaseクライアント
    studentsApi.ts        # 学生データのCRUD（insert / fetch / update）
    useSession.ts           # ログインセッション取得フック
  utils/
    scoring.ts       # 回答から16タイプを算出するロジック
  components/
    CharacterAvatar.tsx
    Landing.tsx
    Quiz.tsx
    IntakeForm.tsx     # 診断後のプロフィール入力フォーム
    Result.tsx
    StudentFlow.tsx    # 学生向けの画面遷移（landing→quiz→intake→result）
    admin/
      AdminLogin.tsx
      AdminDashboard.tsx     # 学生一覧・検索・フィルタ
      StudentDetailModal.tsx # フェーズ・メモの編集
  App.tsx              # ルーティング（"/" と "/admin"）
supabase/
  schema.sql           # テーブル定義とRow Level Securityポリシー
```

## セットアップ

### 1. Supabaseプロジェクトを作成する

1. [supabase.com](https://supabase.com) で無料プロジェクトを作成
2. プロジェクトの `SQL Editor` を開き、`supabase/schema.sql` の内容をそのまま実行してテーブルとポリシーを作成
   - `schema.sql` 内の管理者メールアドレス（`sato.hiroumi@beyond-cafe.com` の部分）は、あなたが管理者ログインに使うメールアドレスに置き換えてください
3. `Authentication > Providers` で Email を有効化し、`Authentication > Users` から管理者用アカウント（自分のメールアドレス＋パスワード）を1件だけ作成
   - `Authentication > Settings` で **一般ユーザーの新規サインアップ（Sign up）は無効化**しておくと安全です（管理者以外がアカウントを作れないようにするため）
4. `Project Settings > API` から `Project URL` と `anon public key` を取得

### 2. 環境変数を設定する

`.env.example` を `.env` にコピーし、取得した値を入力してください。

```bash
cp .env.example .env
```

```
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

### 3. アプリを起動する

```bash
npm install
npm run dev
```

- 学生向け診断: `http://localhost:5173/`
- 管理者ログイン: `http://localhost:5173/#/admin/login`

> Supabaseの環境変数を設定しない場合でも、学生向けの診断自体は最後まで動作します（プロフィール送信のみスキップされます）。管理者ダッシュボードはSupabase設定が必須です。

## ビルド

```bash
npm run build
```

## セキュリティ上の注意

- 管理画面のデータアクセスは Supabase の Row Level Security で「特定の管理者メールアドレスのみ」に制限しています。管理者を増やす場合は `supabase/schema.sql` のポリシーを修正してください。
- `.env` は Git 管理対象外です。Supabaseのキーを誤ってコミットしないよう注意してください。

## 今後の拡張案

- 企業データを実際の提携企業DB / APIに置き換え、送客実績を計測できるようにする
- 診断結果のSNSシェア機能（就活生同士でタイプを比較できると拡散しやすい）
- 管理画面でのCSVエクスポート、面談リマインドの通知
- フェーズ変更履歴のログ化（いつ・どのフェーズに動いたか）
- 診断の信頼性向上のための設問見直し・A/Bテスト
