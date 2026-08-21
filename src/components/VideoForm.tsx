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
import TagCheckboxGroup from "./TagCheckboxGroup";

interface Props {
  onSubmit: (video: ViralVideo) => void;
  editingVideo: ViralVideo | null;
  onCancelEdit: () => void;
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
  saves: 0,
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

export default function VideoForm({ onSubmit, editingVideo, onCancelEdit }: Props) {
  const [form, setForm] = useState<FormState>(() => toFormState(editingVideo));
  const [key, setKey] = useState(editingVideo?.id ?? "new");

  if (editingVideo && editingVideo.id !== key) {
    setForm(toFormState(editingVideo));
    setKey(editingVideo.id);
  }

  const update = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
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
          <span className="mb-1 block text-sm font-medium text-gray-700">参考URL(任意)</span>
          <input
            className="input"
            value={form.url}
            onChange={(e) => update("url", e.target.value)}
            placeholder="https://..."
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">プラットフォーム</span>
          <select
            className="input"
            value={form.platform}
            onChange={(e) => update("platform", e.target.value as Platform)}
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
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
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">保存数</span>
          <input
            type="number"
            min={0}
            className="input"
            value={form.saves}
            onChange={(e) => update("saves", Number(e.target.value))}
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
