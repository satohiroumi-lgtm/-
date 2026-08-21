import type { ViralVideo } from "../types";

const VIDEOS_KEY = "buzz-analyzer:videos:v1";

export function loadVideos(): ViralVideo[] {
  try {
    const raw = localStorage.getItem(VIDEOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveVideos(videos: ViralVideo[]): void {
  try {
    localStorage.setItem(VIDEOS_KEY, JSON.stringify(videos));
  } catch {
    // localStorageが使えない環境では保存をスキップする
  }
}
