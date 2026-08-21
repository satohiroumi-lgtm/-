import type { Platform } from "../types";

export interface YoutubeVideoData {
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  durationSec: number;
  views: number;
  likes: number;
  comments: number;
  platform: Platform;
}

// YouTube ShortsはURLで判別できない場合、3分(180秒)以下を目安に判定する
const SHORTS_MAX_DURATION_SEC = 180;

export function extractVideoId(url: string): string | null {
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/shorts\/)([\w-]{11})/,
    /(?:youtube\.com\/watch\?v=)([\w-]{11})/,
    /(?:youtube\.com\/embed\/)([\w-]{11})/,
    /(?:youtube\.com\/v\/)([\w-]{11})/,
    /(?:youtu\.be\/)([\w-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match) return match[1];
  }
  if (/^[\w-]{11}$/.test(trimmed)) return trimmed;
  return null;
}

export function parseIso8601Duration(iso: string): number {
  const match = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return 0;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  return hours * 3600 + minutes * 60 + seconds;
}

export async function fetchYoutubeVideoData(apiKey: string, url: string): Promise<YoutubeVideoData> {
  const videoId = extractVideoId(url);
  if (!videoId) {
    throw new Error("YouTubeのURLから動画IDを読み取れませんでした。URLを確認してください。");
  }

  const endpoint = new URL("https://www.googleapis.com/youtube/v3/videos");
  endpoint.searchParams.set("part", "snippet,statistics,contentDetails");
  endpoint.searchParams.set("id", videoId);
  endpoint.searchParams.set("key", apiKey);

  let response: Response;
  try {
    response = await fetch(endpoint.toString());
  } catch {
    throw new Error("YouTube APIへの通信に失敗しました。ネットワーク環境を確認してください。");
  }

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error("YouTube APIキーが無効か、利用上限に達しています。キーを確認してください。");
    }
    throw new Error(`YouTube APIの呼び出しに失敗しました(status: ${response.status})。`);
  }

  const data = await response.json();
  const item = data.items?.[0];
  if (!item) {
    throw new Error("動画が見つかりませんでした。URLや公開設定を確認してください。");
  }

  const durationSec = parseIso8601Duration(item.contentDetails?.duration ?? "PT0S");
  const isShort = /\/shorts\//.test(url) || durationSec <= SHORTS_MAX_DURATION_SEC;

  return {
    title: item.snippet?.title ?? "",
    channelTitle: item.snippet?.channelTitle ?? "",
    thumbnailUrl:
      item.snippet?.thumbnails?.high?.url ?? item.snippet?.thumbnails?.default?.url ?? "",
    durationSec,
    views: Number(item.statistics?.viewCount ?? 0),
    likes: Number(item.statistics?.likeCount ?? 0),
    comments: Number(item.statistics?.commentCount ?? 0),
    platform: isShort ? "YouTubeショート" : "YouTube長尺",
  };
}
