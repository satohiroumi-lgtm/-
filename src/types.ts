export type Platform =
  | "YouTubeショート"
  | "YouTube長尺"
  | "TikTok"
  | "Instagramリール"
  | "X(旧Twitter)動画"
  | "その他";

export interface ViralVideo {
  id: string;
  title: string;
  url: string;
  platform: Platform;
  genre: string;
  durationSec: number;
  views: number;
  likes: number;
  comments: number;
  saves: number;
  hookTypes: string[];
  hookText: string;
  structureType: string;
  emotionTags: string[];
  ctaTypes: string[];
  captionStyles: string[];
  soundType: string;
  memo: string;
  createdAt: number;
}

export interface VideoScore {
  hookScore: number;
  structureScore: number;
  emotionScore: number;
  ctaScore: number;
  performanceScore: number;
  overallScore: number;
}

export interface RankedItem {
  label: string;
  count: number;
  ratio: number;
}

export interface AnalysisReport {
  count: number;
  avgDurationSec: number;
  avgOverallScore: number;
  topHookTypes: RankedItem[];
  topStructureTypes: RankedItem[];
  topEmotionTags: RankedItem[];
  topCtaTypes: RankedItem[];
  topCaptionStyles: RankedItem[];
  soundTypeDistribution: RankedItem[];
  platformDistribution: RankedItem[];
  genreDistribution: RankedItem[];
  topPerformer: ViralVideo | null;
  insights: string[];
}

export interface GenerateInput {
  genre: string;
  targetAudience: string;
  platform: Platform;
  durationSec: number;
  tone: string;
}

export interface StructureStep {
  label: string;
  detail: string;
}

export interface GeneratedPlan {
  id: string;
  hookTypeLabel: string;
  structureTypeLabel: string;
  titleOptions: string[];
  hookScript: string;
  structureSteps: StructureStep[];
  videoPrompt: string;
  narrationDraft: string;
  thumbnailIdeas: string[];
  captionAndHashtags: string;
}
