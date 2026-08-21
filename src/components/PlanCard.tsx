import type { GeneratedPlan } from "../types";
import CopyButton from "./CopyButton";

interface Props {
  plan: GeneratedPlan;
  index: number;
}

export default function PlanCard({ plan, index }: Props) {
  return (
    <div className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-gray-900">企画案 {index + 1}</h3>
        <div className="flex gap-1.5">
          <span className="rounded-full bg-fuchsia-100 px-2.5 py-1 text-xs font-semibold text-fuchsia-700">
            {plan.hookTypeLabel}
          </span>
          <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-700">
            {plan.structureTypeLabel}
          </span>
        </div>
      </div>

      <div>
        <p className="mb-1 text-xs font-semibold text-gray-500">タイトル案</p>
        <ul className="space-y-1 text-sm text-gray-800">
          {plan.titleOptions.map((t) => (
            <li key={t} className="rounded-lg bg-gray-50 px-3 py-1.5">
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="mb-1 text-xs font-semibold text-gray-500">冒頭フック台本</p>
        <p className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-800">{plan.hookScript}</p>
      </div>

      <div>
        <p className="mb-1 text-xs font-semibold text-gray-500">構成</p>
        <ol className="space-y-1 text-sm text-gray-800">
          {plan.structureSteps.map((s) => (
            <li key={s.label} className="rounded-lg bg-gray-50 px-3 py-1.5">
              <span className="font-semibold">{s.label}: </span>
              {s.detail}
            </li>
          ))}
        </ol>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <p className="text-xs font-semibold text-gray-500">動画生成AI向けプロンプト</p>
          <CopyButton text={plan.videoPrompt} />
        </div>
        <pre className="whitespace-pre-wrap rounded-lg bg-gray-900 p-3 text-xs leading-relaxed text-gray-100">
          {plan.videoPrompt}
        </pre>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <p className="text-xs font-semibold text-gray-500">ナレーション/台本たたき台</p>
          <CopyButton text={plan.narrationDraft} />
        </div>
        <pre className="whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-xs leading-relaxed text-gray-800">
          {plan.narrationDraft}
        </pre>
      </div>

      <div>
        <p className="mb-1 text-xs font-semibold text-gray-500">サムネイル案</p>
        <ul className="space-y-1 text-sm text-gray-800">
          {plan.thumbnailIdeas.map((t, i) => (
            <li key={i} className="rounded-lg bg-gray-50 px-3 py-1.5">
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <p className="text-xs font-semibold text-gray-500">キャプション・ハッシュタグ案</p>
          <CopyButton text={plan.captionAndHashtags} />
        </div>
        <pre className="whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-xs leading-relaxed text-gray-800">
          {plan.captionAndHashtags}
        </pre>
      </div>
    </div>
  );
}
