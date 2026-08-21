import type { ViralVideo } from "../types";
import { computeVideoScore } from "../utils/analysis";

interface Props {
  videos: ViralVideo[];
  onEdit: (video: ViralVideo) => void;
  onDelete: (id: string) => void;
}

export default function VideoList({ videos, onEdit, onDelete }: Props) {
  if (videos.length === 0) {
    return (
      <p className="rounded-2xl bg-white p-5 text-sm text-gray-500 shadow-sm">
        まだ登録された動画がありません。上のフォームからバズった参考動画を登録してください。
      </p>
    );
  }

  const allViews = videos.map((v) => v.views);

  return (
    <div className="space-y-3">
      {videos.map((video) => {
        const score = computeVideoScore(video, allViews);
        return (
          <div key={video.id} className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                {video.thumbnailUrl && (
                  <img
                    src={video.thumbnailUrl}
                    alt=""
                    className="h-12 w-20 shrink-0 rounded-lg object-cover"
                  />
                )}
                <div>
                  <p className="font-semibold text-gray-900">{video.title}</p>
                  <p className="text-xs text-gray-500">
                    {video.platform} ・ {video.genre} ・ {video.durationSec}秒 ・{" "}
                    {video.views.toLocaleString()}回再生
                    {video.channelTitle && ` ・ ${video.channelTitle}`}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-full bg-fuchsia-100 px-3 py-1 text-xs font-bold text-fuchsia-700">
                  総合{score.overallScore}点
                </span>
                <button
                  type="button"
                  onClick={() => onEdit(video)}
                  className="rounded-lg border border-gray-300 px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-50"
                >
                  編集
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(video.id)}
                  className="rounded-lg border border-red-200 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50"
                >
                  削除
                </button>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5 text-xs text-gray-600">
              {video.hookTypes.map((h) => (
                <span key={h} className="rounded-full bg-gray-100 px-2 py-0.5">
                  {h}
                </span>
              ))}
              {video.structureType && (
                <span className="rounded-full bg-gray-100 px-2 py-0.5">{video.structureType}</span>
              )}
              {video.emotionTags.map((e) => (
                <span key={e} className="rounded-full bg-gray-100 px-2 py-0.5">
                  {e}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
