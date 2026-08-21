import { useEffect, useMemo, useState } from "react";
import type { GenerateInput, GeneratedPlan, ViralVideo } from "./types";
import { loadVideos, loadYoutubeApiKey, saveVideos, saveYoutubeApiKey } from "./lib/storage";
import { computeAnalysisReport } from "./utils/analysis";
import { generatePlans } from "./utils/promptGenerator";
import TabNav from "./components/TabNav";
import ApiKeySettings from "./components/ApiKeySettings";
import VideoForm from "./components/VideoForm";
import VideoList from "./components/VideoList";
import AnalysisSheet from "./components/AnalysisSheet";
import GenerateForm from "./components/GenerateForm";
import PlanCard from "./components/PlanCard";

const TABS = [
  { key: "register", label: "① バズ動画を登録" },
  { key: "analysis", label: "② 分析票" },
  { key: "generate", label: "③ 企画・プロンプト生成" },
];

const defaultGenerateInput: GenerateInput = {
  genre: "",
  targetAudience: "",
  platform: "YouTubeショート",
  durationSec: 30,
  tone: "",
};

function App() {
  const [activeTab, setActiveTab] = useState(TABS[0].key);
  const [videos, setVideos] = useState<ViralVideo[]>(() => loadVideos());
  const [editingVideo, setEditingVideo] = useState<ViralVideo | null>(null);
  const [plans, setPlans] = useState<GeneratedPlan[]>([]);
  const [apiKey, setApiKey] = useState(() => loadYoutubeApiKey());

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    saveYoutubeApiKey(key);
  };

  useEffect(() => {
    saveVideos(videos);
  }, [videos]);

  const report = useMemo(() => computeAnalysisReport(videos), [videos]);

  const handleAddOrUpdate = (video: ViralVideo) => {
    setVideos((prev) => {
      const exists = prev.some((v) => v.id === video.id);
      return exists ? prev.map((v) => (v.id === video.id ? video : v)) : [video, ...prev];
    });
    setEditingVideo(null);
  };

  const handleDelete = (id: string) => {
    setVideos((prev) => prev.filter((v) => v.id !== id));
    if (editingVideo?.id === id) setEditingVideo(null);
  };

  const handleGenerate = (input: GenerateInput) => {
    setPlans(generatePlans(input, report));
  };

  return (
    <div className="min-h-screen pb-16">
      <header className="bg-gradient-to-r from-fuchsia-600 to-purple-700 px-4 py-8 text-white">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-2xl font-bold">バズタネ</h1>
          <p className="mt-1 text-sm text-fuchsia-100">
            バズったYouTube動画のURLを入れるだけで指標を自動取得・分析し、「伸びる要素」を抽出して、指定ジャンルで100万回再生を狙える企画・プロンプトを作成します。
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        <TabNav tabs={TABS} active={activeTab} onChange={setActiveTab} />

        {activeTab === "register" && (
          <div className="space-y-5">
            <ApiKeySettings apiKey={apiKey} onSave={handleSaveApiKey} />
            <VideoForm
              onSubmit={handleAddOrUpdate}
              editingVideo={editingVideo}
              onCancelEdit={() => setEditingVideo(null)}
              apiKey={apiKey}
            />
            <VideoList videos={videos} onEdit={setEditingVideo} onDelete={handleDelete} />
          </div>
        )}

        {activeTab === "analysis" && <AnalysisSheet report={report} />}

        {activeTab === "generate" && (
          <div className="space-y-5">
            <GenerateForm onGenerate={handleGenerate} initial={defaultGenerateInput} />
            {plans.length > 0 && (
              <div className="space-y-5">
                {plans.map((plan, i) => (
                  <PlanCard key={plan.id} plan={plan} index={i} />
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
