import { useState } from "react";

interface Props {
  apiKey: string;
  onSave: (apiKey: string) => void;
}

export default function ApiKeySettings({ apiKey, onSave }: Props) {
  const [open, setOpen] = useState(!apiKey);
  const [draft, setDraft] = useState(apiKey);

  const handleSave = () => {
    onSave(draft.trim());
    setOpen(false);
  };

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left text-sm font-semibold text-gray-800"
      >
        <span>
          YouTube Data APIキー設定 {apiKey ? "✅ 設定済み" : "⚠️ 未設定(取得に必要です)"}
        </span>
        <span className="text-xs text-gray-400">{open ? "閉じる" : "開く"}</span>
      </button>
      {open && (
        <div className="mt-3 space-y-2">
          <p className="text-xs text-gray-500">
            Google Cloud Consoleで「YouTube Data API v3」を有効化し、作成したAPIキーを入力してください。キーはこの端末のブラウザ内にのみ保存され、外部には送信されません。
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="password"
              className="input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="YouTube Data API キー"
            />
            <button
              type="button"
              onClick={handleSave}
              className="shrink-0 rounded-xl bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-700"
            >
              保存
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
