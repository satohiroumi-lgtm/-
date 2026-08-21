import { useState } from "react";
import type { Student } from "../../data/students";
import { PHASE_OPTIONS } from "../../data/students";
import { TYPES } from "../../data/types";
import type { TypeCode } from "../../data/types";
import CharacterAvatar from "../CharacterAvatar";
import { updateStudent } from "../../lib/studentsApi";

interface Props {
  student: Student;
  onClose: () => void;
  onSaved: (updated: Student) => void;
}

export default function StudentDetailModal({ student, onClose, onSaved }: Props) {
  const type = TYPES[student.type_code as TypeCode];
  const [phase, setPhase] = useState(student.phase);
  const [notes, setNotes] = useState(student.notes);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    const { error: saveError } = await updateStudent(student.id, { phase, notes });
    setSaving(false);
    if (saveError) {
      setError("保存に失敗しました");
      return;
    }
    onSaved({ ...student, phase, notes });
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <CharacterAvatar emoji={type.emoji} theme={type.theme} size={56} animated={false} />
            <div>
              <h2 className="font-bold text-gray-900">{student.name}</h2>
              <p className="text-xs text-gray-500">
                {student.university} ・ {student.grade}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm mb-5">
          <DL label="連絡先" value={student.contact} />
          <DL label="診断タイプ" value={`${type.name}（${type.code}）`} />
          <DL label="登録日" value={new Date(student.created_at).toLocaleDateString("ja-JP")} />
          <DL label="更新日" value={new Date(student.updated_at).toLocaleDateString("ja-JP")} />
        </dl>

        <div className="mb-5">
          <p className="text-xs font-semibold text-gray-500 mb-1.5">興味のある業界</p>
          <div className="flex flex-wrap gap-1.5">
            {student.desired_industries.map((i) => (
              <span
                key={i}
                className="text-xs font-semibold px-2.5 py-1 rounded-full bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200"
              >
                {i}
              </span>
            ))}
          </div>
        </div>

        <div className="mb-5">
          <p className="text-xs font-semibold text-gray-500 mb-1.5">診断結果の強み</p>
          <ul className="text-sm text-gray-700 space-y-1">
            {type.strengths.map((s) => (
              <li key={s}>・{s}</li>
            ))}
          </ul>
        </div>

        <label className="flex flex-col gap-1.5 mb-4">
          <span className="text-xs font-semibold text-gray-500">フェーズ</span>
          <select value={phase} onChange={(e) => setPhase(e.target.value)} className="input">
            {PHASE_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 mb-4">
          <span className="text-xs font-semibold text-gray-500">面談メモ</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            className="input resize-none"
            placeholder="面談で話した内容、紹介した企業などを記録できます"
          />
        </label>

        {error && <p className="text-sm text-red-500 mb-3">{error}</p>}

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="text-sm font-semibold text-gray-500 hover:text-gray-700 px-4 py-2"
          >
            閉じる
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="text-sm font-semibold text-white bg-fuchsia-600 hover:bg-fuchsia-700 disabled:opacity-60 rounded-full px-5 py-2"
          >
            {saving ? "保存中..." : "保存する"}
          </button>
        </div>
      </div>
    </div>
  );
}

function DL({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-gray-400">{label}</dt>
      <dd className="text-gray-800 font-medium">{value}</dd>
    </div>
  );
}
