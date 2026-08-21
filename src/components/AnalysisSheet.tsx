import type { ReactNode } from "react";
import type { AnalysisReport, RankedItem } from "../types";

interface Props {
  report: AnalysisReport;
}

function RankingBar({ items, accent = "bg-fuchsia-500" }: { items: RankedItem[]; accent?: string }) {
  if (items.length === 0) return <p className="text-xs text-gray-400">データなし</p>;
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.label}>
          <div className="mb-0.5 flex justify-between text-xs text-gray-600">
            <span>{item.label}</span>
            <span>
              {item.count}本({Math.round(item.ratio * 100)}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full ${accent}`}
              style={{ width: `${Math.max(4, Math.round(item.ratio * 100))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <h3 className="mb-3 text-sm font-bold text-gray-800">{title}</h3>
      {children}
    </div>
  );
}

export default function AnalysisSheet({ report }: Props) {
  if (report.count === 0) {
    return (
      <p className="rounded-2xl bg-white p-5 text-sm text-gray-500 shadow-sm">
        {report.insights[0]}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-fuchsia-600 to-purple-700 p-5 text-white shadow-sm">
        <p className="text-xs uppercase tracking-wide text-fuchsia-100">分析サマリー</p>
        <p className="mt-1 text-2xl font-bold">
          {report.count}本を分析 ・ 平均スコア {Math.round(report.avgOverallScore)}点
        </p>
        <ul className="mt-3 space-y-1.5 text-sm text-fuchsia-50">
          {report.insights.map((line, i) => (
            <li key={i}>・{line}</li>
          ))}
        </ul>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Section title="🎣 冒頭フックの傾向">
          <RankingBar items={report.topHookTypes} />
        </Section>
        <Section title="🧩 構成パターンの傾向">
          <RankingBar items={report.topStructureTypes} accent="bg-purple-500" />
        </Section>
        <Section title="💥 感情トリガーの傾向">
          <RankingBar items={report.topEmotionTags} accent="bg-amber-500" />
        </Section>
        <Section title="📣 CTA・エンゲージメント施策">
          <RankingBar items={report.topCtaTypes} accent="bg-emerald-500" />
        </Section>
        <Section title="🔤 テロップ・キャプションの傾向">
          <RankingBar items={report.topCaptionStyles} accent="bg-sky-500" />
        </Section>
        <Section title="🎵 音源タイプの傾向">
          <RankingBar items={report.soundTypeDistribution} accent="bg-rose-500" />
        </Section>
        <Section title="📱 プラットフォーム分布">
          <RankingBar items={report.platformDistribution} accent="bg-indigo-500" />
        </Section>
        <Section title="🏷️ ジャンル分布">
          <RankingBar items={report.genreDistribution} accent="bg-teal-500" />
        </Section>
      </div>

      {report.topPerformer && (
        <Section title="🏆 最も伸びた動画">
          <p className="text-sm font-semibold text-gray-900">{report.topPerformer.title}</p>
          <p className="mt-1 text-xs text-gray-500">
            {report.topPerformer.platform} ・ {report.topPerformer.views.toLocaleString()}回再生 ・{" "}
            {report.topPerformer.durationSec}秒
          </p>
          {report.topPerformer.memo && (
            <p className="mt-2 text-xs text-gray-600">考察メモ: {report.topPerformer.memo}</p>
          )}
        </Section>
      )}
    </div>
  );
}
