import { useState } from "react";
import type { FormEvent } from "react";
import CharacterAvatar from "./CharacterAvatar";
import { GRADE_OPTIONS, INDUSTRY_OPTIONS } from "../data/students";
import type { NewStudent } from "../data/students";
import type { TypeCode } from "../data/types";
import { TYPES } from "../data/types";
import { createStudent } from "../lib/studentsApi";
import { isSupabaseConfigured } from "../lib/supabase";

interface Props {
  typeCode: TypeCode;
  onDone: () => void;
}

export default function IntakeForm({ typeCode, onDone }: Props) {
  const type = TYPES[typeCode];
  const [name, setName] = useState("");
  const [university, setUniversity] = useState("");
  const [grade, setGrade] = useState(GRADE_OPTIONS[0]);
  const [contact, setContact] = useState("");
  const [industries, setIndustries] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleIndustry(industry: string) {
    setIndustries((prev) =>
      prev.includes(industry) ? prev.filter((i) => i !== industry) : [...prev, industry],
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !university.trim() || !contact.trim() || industries.length === 0) {
      setError("すべての項目を入力し、興味のある業界を1つ以上選んでください");
      return;
    }

    if (!isSupabaseConfigured) {
      // Supabase未設定でも診断結果自体は見られるようにする
      onDone();
      return;
    }

    setSubmitting(true);
    const payload: NewStudent = {
      name: name.trim(),
      university: university.trim(),
      grade,
      contact: contact.trim(),
      desired_industries: industries,
      type_code: typeCode,
    };
    const { error: submitError } = await createStudent(payload);
    setSubmitting(false);

    if (submitError) {
      setError("送信に失敗しました。時間をおいて再度お試しください。");
      return;
    }
    onDone();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-fuchsia-50 via-white to-sky-50 flex flex-col items-center px-6 py-12">
      <CharacterAvatar emoji={type.emoji} theme={type.theme} size={120} />
      <p className="mt-4 text-sm text-gray-500">あなたのタイプは...</p>
      <h1 className="text-xl font-extrabold text-gray-900">{type.name}</h1>

      <div className="mt-8 max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-bold text-gray-900 mb-1">診断結果を見る前に、少しだけ教えてください</h2>
        <p className="text-xs text-gray-500 mb-6">
          入力いただいた情報は、あなたに合った企業のご紹介や面談のご案内に利用します。
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="お名前">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="山田 太郎"
              className="input"
            />
          </Field>

          <Field label="大学名">
            <input
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              placeholder="〇〇大学"
              className="input"
            />
          </Field>

          <Field label="学年">
            <select value={grade} onChange={(e) => setGrade(e.target.value)} className="input">
              {GRADE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </Field>

          <Field label="連絡先（メールアドレスなど）">
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="example@university.ac.jp"
              className="input"
            />
          </Field>

          <Field label="興味のある業界（複数選択可）">
            <div className="flex flex-wrap gap-2">
              {INDUSTRY_OPTIONS.map((industry) => {
                const selected = industries.includes(industry);
                return (
                  <button
                    type="button"
                    key={industry}
                    onClick={() => toggleIndustry(industry)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                      selected
                        ? "bg-fuchsia-600 border-fuchsia-600 text-white"
                        : "bg-white border-gray-200 text-gray-600 hover:border-fuchsia-300"
                    }`}
                  >
                    {industry}
                  </button>
                );
              })}
            </div>
          </Field>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full rounded-full bg-fuchsia-600 hover:bg-fuchsia-700 disabled:opacity-60 transition-colors text-white font-bold py-3"
          >
            {submitting ? "送信中..." : "診断結果を見る"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-gray-500">{label}</span>
      {children}
    </label>
  );
}
