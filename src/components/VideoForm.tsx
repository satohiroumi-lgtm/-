import { useState } from "react";
import type { FormEvent } from "react";
import type { Platform, ViralVideo } from "../types";
import {
  CAPTION_STYLES,
  CTA_TYPES,
  EMOTION_TAGS,
  HOOK_TYPES,
  PLATFORMS,
  SOUND_TYPES,
  STRUCTURE_TYPES,
} from "../data/tagOptions";
import { fetchYoutubeVideoData } from "../lib/youtube";
import TagCheckboxGroup from "./TagCheckboxGroup";

interface Props {
  onSubmit: (video: ViralVideo) => void;
  editingVideo: ViralVideo | null;
  onCancelEdit: () => void;
  apiKey: string;
}

const emptyForm = {
  title: "",
  url: "",
  platform: "YouTubeショート" as Platform,
  genre: "",
  durationSec: 30,
  views: 0,
  likes: 0,
  comments: 0,
  channelTitle: "",
  thumbnailUrl: "",
  hookTypes: [] as string[],
  hookText: "",
  structureType: "",
  emotionTags: [] as string[],
  ctaTypes: [] as string[],
  captionStyles: [] as string[],
  soundType: "",
  memo: "",
};

type FormState = typeof emptyForm;

function toFormState(video: ViralVideo | null): FormState {
  if (!video) return emptyForm;
  const { id: _id, createdAt: _createdAt, ...rest } = video;
  return rest;
}

export default function VideoForm({ onSubmit, editingVideo, onCancelEdit, apiKey }: Props) {
  const [form, setForm] = useState<FormState>(() => toFormState(editingVideo));
  const [key, setKey] = useState(editingVideo?.id ?? "new");
  const [fetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState("");

  if (editingVideo && editingVideo.id !== key) {
    setForm(toFormState(editingVideo));
    setKey(editingVideo.id);
  }

  const update = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFetch = async () => {
    setFetchError("");
    if (!apiKey) {
      setFetchError("YouTube Data APIキーが未設定です。上の設定欄でキーを保存してください。");
      return;
    }
    if (!form.url.trim()) {
      setFetchError("YouTubeのURLを入力してください。");
      return;
    }
    setFetching(true);
    try {
      const data = await fetchYoutubeVideoData(apiKey, form.url);
      setForm((prev) => ({
        ...prev,
        title: data.title,
        durationSec: data.durationSec,
        views: data.views,
        likes: data.likes,
        comments: data.comments,
        channelTitle: data.channelTitle,
        thumbnailUrl: data.thumbnailUrl,
        platform: data.platform,
      }));
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : "取得中にエラーが発生しました。");
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.genre.trim()) return;

    const video: ViralVideo = {
      id: editingVideo?.id ?? crypto.randomUUID(),
      createdAt: editingVideo?.createdAt ?? Date.now(),
      ...form,
    };
    onSubmit(video);
    if (!editingVideo) {
      setForm(emptyForm);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl bg-white p-5 shadow-sm">
      <div>
        <span className="mb-1 block text-sm font-medium text-gray-700">YouTube動画のURL *</span>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            className="input"
            value={form.url}
            onChange={(e) => update("url", e.target.value)}
            placeholder="https://www.youtube.com/watch?v=... または https://youtu.be/..."
          />
          <button
            type="button"
            onClick={handleFetch}
            disabled={fetching}
            className="shrink-0 rounded-xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-60"
          >
            {fetching ? "取得中..." : "情報を取得"}
          </button>
        </div>
        {fetchError && <p className="mt-1 text-xs text-red-600">{fetchError}</p>}
        <p className="mt-1 text-xs text-gray-400">
          再生数・いいね数・コメント数・動画尺・タイトルはURLから自動取得されます。取得後も手動で修正できます。
        </p>
      </div>

      {form.thumbnailUrl && (
        <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
          <img src={form.thumbnailUrl} alt="" className="h-16 w-28 rounded-lg object-cover" />
          <div className="text-xs text-gray-600">
            <p className="font-semibold text-gray-800">{form.channelTitle}</p>
            <p>{form.platform}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">タイトル *</span>
          <input
            className="input"
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder="例: 3日で部屋が片付く裏ワザ"
            required
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">ジャンル *</span>
          <input
            className="input"
            value={form.genre}
            onChange={(e) => update("genre", e.target.value)}
            placeholder="例: 掃除・収納"
            required
          />
        </label>
        <div className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">種別</span>
          <div className="flex gap-2">
            {PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => update("platform", p)}
                className={`rounded-xl border px-3 py-2 text-sm font-medium ${
                  form.platform === p
                    ? "border-fuchsia-500 bg-fuchsia-500 text-white"
                    : "border-gray-300 bg-white text-gray-600"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">動画尺(秒)</span>
          <input
            type="number"
            min={1}
            className="input"
            value={form.durationSec}
            onChange={(e) => update("durationSec", Number(e.target.value))}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">再生数</span>
          <input
            type="number"
            min={0}
            className="input"
            value={form.views}
            onChange={(e) => update("views", Number(e.target.value))}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">いいね数</span>
          <input
            type="number"
            min={0}
            className="input"
            value={form.likes}
            onChange={(e) => update("likes", Number(e.target.value))}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">コメント数</span>
          <input
            type="number"
            min={0}
            className="input"
            value={form.comments}
            onChange={(e) => update("comments", Number(e.target.value))}
          />
        </label>
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium text-gray-700">冒頭フックのタイプ(複数選択可)</span>
        <TagCheckboxGroup
          options={HOOK_TYPES}
          selected={form.hookTypes}
          onChange={(v) => update("hookTypes", v)}
        />
      </div>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700">冒頭3秒の内容メモ</span>
        <textarea
          className="input"
          rows={2}
          value={form.hookText}
          onChange={(e) => update("hookText", e.target.value)}
          placeholder="冒頭でどんな映像・セリフ・テロップだったか"
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700">構成タイプ</span>
        <select
          className="input"
          value={form.structureType}
          onChange={(e) => update("structureType", e.target.value)}
        >
          <option value="">選択してください</option>
          {STRUCTURE_TYPES.map((s) => (
            <option key={s.label} value={s.label}>
              {s.label}
            </option>
          ))}
        </select>
      </label>

      <div>
        <span className="mb-1 block text-sm font-medium text-gray-700">感情トリガー(複数選択可)</span>
        <TagCheckboxGroup
          options={EMOTION_TAGS}
          selected={form.emotionTags}
          onChange={(v) => update("emotionTags", v)}
        />
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium text-gray-700">CTA・エンゲージメント施策(複数選択可)</span>
        <TagCheckboxGroup
          options={CTA_TYPES}
          selected={form.ctaTypes}
          onChange={(v) => update("ctaTypes", v)}
        />
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium text-gray-700">テロップ・キャプションの特徴(複数選択可)</span>
        <TagCheckboxGroup
          options={CAPTION_STYLES}
          selected={form.captionStyles}
          onChange={(v) => update("captionStyles", v)}
        />
      </div>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700">音源タイプ</span>
        <select
          className="input"
          value={form.soundType}
          onChange={(e) => update("soundType", e.target.value)}
        >
          <option value="">選択してください</option>
          {SOUND_TYPES.map((s) => (
            <option key={s.label} value={s.label}>
              {s.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700">考察メモ</span>
        <textarea
          className="input"
          rows={2}
          value={form.memo}
          onChange={(e) => update("memo", e.target.value)}
          placeholder="なぜ伸びたと思うか、自分の考察を書く"
        />
      </label>

      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded-xl bg-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-fuchsia-700"
        >
          {editingVideo ? "更新する" : "登録する"}
        </button>
        {editingVideo && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            キャンセル
          </button>
        )}
      </div>
    </form>
  );
}
