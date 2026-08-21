import { useState } from "react";
import type { FormEvent } from "react";
import type { GenerateInput, Platform } from "../types";
import { PLATFORMS } from "../data/tagOptions";

interface Props {
  onGenerate: (input: GenerateInput) => void;
  initial: GenerateInput;
}

export default function GenerateForm({ onGenerate, initial }: Props) {
  const [form, setForm] = useState<GenerateInput>(initial);

  const update = <K extends keyof GenerateInput>(field: K, value: GenerateInput[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.genre.trim()) return;
    onGenerate(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">対象ジャンル *</span>
          <input
            className="input"
            value={form.genre}
            onChange={(e) => update("genre", e.target.value)}
            placeholder="例: 料理・時短レシピ"
            required
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">ターゲット視聴者</span>
          <input
            className="input"
            value={form.targetAudience}
            onChange={(e) => update("targetAudience", e.target.value)}
            placeholder="例: 一人暮らしの20代社会人"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">投稿プラットフォーム</span>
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
          <span className="mb-1 block text-sm font-medium text-gray-700">想定尺(秒)</span>
          <input
            type="number"
            min={5}
            className="input"
            value={form.durationSec}
            onChange={(e) => update("durationSec", Number(e.target.value))}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm font-medium text-gray-700">トーン・雰囲気(任意)</span>
          <input
            className="input"
            value={form.tone}
            onChange={(e) => update("tone", e.target.value)}
            placeholder="例: テンポよく明るく、少しコミカルに"
          />
        </label>
      </div>
      <button
        type="submit"
        className="rounded-xl bg-fuchsia-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-fuchsia-700"
      >
        分析結果をもとに企画・プロンプトを生成する
      </button>
    </form>
  );
}
