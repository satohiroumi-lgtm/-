import type { AnalysisReport, RankedItem, ViralVideo, VideoScore } from "../types";
import { HOOK_TYPES, STRUCTURE_TYPES } from "../data/tagOptions";

const highRetentionHooks = new Set(
  HOOK_TYPES.filter((h) => h.highRetention).map((h) => h.label),
);
const highRetentionStructures = new Set(
  STRUCTURE_TYPES.filter((s) => s.highRetention).map((s) => s.label),
);

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function computeVideoScore(video: ViralVideo, allViews: number[]): VideoScore {
  const hookBonus = video.hookTypes.some((h) => highRetentionHooks.has(h)) ? 15 : 0;
  const hookScore = clamp(
    30 + video.hookTypes.length * 12 + (video.hookText.trim().length > 15 ? 15 : 0) + hookBonus,
  );

  const structureBonus = highRetentionStructures.has(video.structureType) ? 20 : 0;
  const structureScore = clamp(video.structureType ? 55 + structureBonus : 25);

  const comboBonus = video.emotionTags.includes("驚き") && video.emotionTags.includes("共感") ? 10 : 0;
  const emotionScore = clamp(25 + video.emotionTags.length * 14 + comboBonus);

  const ctaScore = clamp(15 + video.ctaTypes.length * 20);

  const sorted = [...allViews].sort((a, b) => a - b);
  const rank = sorted.findIndex((v) => v >= video.views);
  const percentile = sorted.length > 1 ? rank / (sorted.length - 1) : 1;
  const performanceScore = clamp(percentile * 100);

  const overallScore = clamp(
    hookScore * 0.25 +
      structureScore * 0.2 +
      emotionScore * 0.2 +
      ctaScore * 0.15 +
      performanceScore * 0.2,
  );

  return { hookScore, structureScore, emotionScore, ctaScore, performanceScore, overallScore };
}

function rankTags(lists: string[][]): RankedItem[] {
  const counts = new Map<string, number>();
  for (const list of lists) {
    for (const label of list) {
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
  }
  const denom = lists.length || 1;
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count, ratio: count / denom }))
    .sort((a, b) => b.count - a.count);
}

function rankSingle(values: string[]): RankedItem[] {
  const nonEmpty = values.filter((v): v is string => Boolean(v));
  return rankTags(nonEmpty.map((v) => [v]));
}

function buildInsights(videos: ViralVideo[], report: Omit<AnalysisReport, "insights">): string[] {
  if (videos.length === 0) {
    return ["まだバズ動画が登録されていません。まずは①のタブで参考にしたい動画を3本以上登録してください。"];
  }

  const insights: string[] = [];
  const pct = (r: number) => Math.round(r * 100);

  if (report.topHookTypes[0]) {
    const t = report.topHookTypes[0];
    insights.push(
      `登録した${report.count}本中${t.count}本(${pct(t.ratio)}%)が「${t.label}」フックを採用しています。冒頭3秒で最も再現性の高い勝ちパターンです。`,
    );
  }
  if (report.topStructureTypes[0]) {
    const t = report.topStructureTypes[0];
    insights.push(`構成は「${t.label}」が最多(${t.count}本)。この構成を軸にすると再現性が高まります。`);
  }
  if (report.topEmotionTags[0]) {
    const t = report.topEmotionTags[0];
    insights.push(`感情トリガーは「${t.label}」が中心です。企画の切り口を考える際はこの感情を起点にしてください。`);
  }
  if (report.topCtaTypes[0]) {
    const t = report.topCtaTypes[0];
    insights.push(`CTAは「${t.label}」が最も多く使われており、エンゲージメント獲得の定石になっています。`);
  }
  if (report.topPerformer) {
    const v = report.topPerformer;
    insights.push(
      `最も再生数が伸びた「${v.title}」(${v.views.toLocaleString()}回)は、${v.hookTypes.join("・") || "フック未設定"}のフックと「${v.structureType || "構成未設定"}」構成の組み合わせです。`,
    );
  }
  insights.push(
    `平均動画尺は${Math.round(report.avgDurationSec)}秒、平均総合スコアは${Math.round(report.avgOverallScore)}点です。`,
  );

  return insights;
}

export function computeAnalysisReport(videos: ViralVideo[]): AnalysisReport {
  const count = videos.length;
  const avgDurationSec = count ? videos.reduce((s, v) => s + v.durationSec, 0) / count : 0;

  const allViews = videos.map((v) => v.views);
  const scores = videos.map((v) => computeVideoScore(v, allViews));
  const avgOverallScore = count ? scores.reduce((s, sc) => s + sc.overallScore, 0) / count : 0;

  const topPerformer = count
    ? videos.reduce((best, v) => (v.views > best.views ? v : best), videos[0])
    : null;

  const base: Omit<AnalysisReport, "insights"> = {
    count,
    avgDurationSec,
    avgOverallScore,
    topHookTypes: rankTags(videos.map((v) => v.hookTypes)).slice(0, 5),
    topStructureTypes: rankSingle(videos.map((v) => v.structureType)).slice(0, 5),
    topEmotionTags: rankTags(videos.map((v) => v.emotionTags)).slice(0, 5),
    topCtaTypes: rankTags(videos.map((v) => v.ctaTypes)).slice(0, 5),
    topCaptionStyles: rankTags(videos.map((v) => v.captionStyles)).slice(0, 5),
    soundTypeDistribution: rankSingle(videos.map((v) => v.soundType)),
    platformDistribution: rankSingle(videos.map((v) => v.platform)),
    genreDistribution: rankSingle(videos.map((v) => v.genre)),
    topPerformer,
  };

  return { ...base, insights: buildInsights(videos, base) };
}
