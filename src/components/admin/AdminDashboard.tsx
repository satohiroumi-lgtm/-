import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useSession } from "../../lib/useSession";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import { fetchStudents } from "../../lib/studentsApi";
import type { Student } from "../../data/students";
import { PHASE_OPTIONS } from "../../data/students";
import { TYPES } from "../../data/types";
import type { TypeCode } from "../../data/types";
import CharacterAvatar from "../CharacterAvatar";
import StudentDetailModal from "./StudentDetailModal";

export default function AdminDashboard() {
  const { session, loading: sessionLoading } = useSession();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [phaseFilter, setPhaseFilter] = useState<string>("すべて");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Student | null>(null);

  useEffect(() => {
    if (!session) return;
    load();
  }, [session]);

  async function load() {
    setLoading(true);
    const { data, error: fetchError } = await fetchStudents();
    setLoading(false);
    if (fetchError) {
      setError(fetchError);
      return;
    }
    setStudents(data);
  }

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchesPhase = phaseFilter === "すべて" || s.phase === phaseFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.university.toLowerCase().includes(q) ||
        s.desired_industries.some((i) => i.toLowerCase().includes(q));
      return matchesPhase && matchesSearch;
    });
  }, [students, phaseFilter, search]);

  if (sessionLoading) return null;
  if (!session) return <Navigate to="/admin/login" replace />;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="font-bold text-gray-900">学生管理ダッシュボード</h1>
          <p className="text-xs text-gray-400">{session.user.email}</p>
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ログアウト
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {!isSupabaseConfigured && (
          <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            Supabaseが未設定のため、学生データを取得できません。README.mdの手順に沿って設定してください。
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 mb-5">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="名前・大学・業界で検索"
            className="input max-w-xs"
          />
          <select
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value)}
            className="input max-w-[180px]"
          >
            <option value="すべて">すべてのフェーズ</option>
            {PHASE_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <button
            onClick={load}
            className="text-sm font-semibold text-gray-600 hover:text-gray-800 border border-gray-200 rounded-full px-4 py-2"
          >
            再読み込み
          </button>
          <span className="text-xs text-gray-400 ml-auto">{filtered.length}件 / 全{students.length}件</span>
        </div>

        {error && <p className="text-sm text-red-500 mb-4">読み込みエラー: {error}</p>}

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                <th className="px-4 py-3 font-semibold">名前</th>
                <th className="px-4 py-3 font-semibold">大学</th>
                <th className="px-4 py-3 font-semibold">学年</th>
                <th className="px-4 py-3 font-semibold">タイプ</th>
                <th className="px-4 py-3 font-semibold">志望業界</th>
                <th className="px-4 py-3 font-semibold">フェーズ</th>
                <th className="px-4 py-3 font-semibold">登録日</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    読み込み中...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    該当する学生がいません
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((s) => {
                  const type = TYPES[s.type_code as TypeCode];
                  return (
                    <tr
                      key={s.id}
                      onClick={() => setSelected(s)}
                      className="border-b border-gray-50 last:border-0 hover:bg-fuchsia-50/40 cursor-pointer"
                    >
                      <td className="px-4 py-3 font-semibold text-gray-800">{s.name}</td>
                      <td className="px-4 py-3 text-gray-600">{s.university}</td>
                      <td className="px-4 py-3 text-gray-600">{s.grade}</td>
                      <td className="px-4 py-3">
                        {type && (
                          <span className="inline-flex items-center gap-1.5 text-gray-700">
                            <CharacterAvatar emoji={type.emoji} theme={type.theme} size={24} animated={false} />
                            {type.name}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {s.desired_industries.slice(0, 2).map((i) => (
                            <span
                              key={i}
                              className="text-xs px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200"
                            >
                              {i}
                            </span>
                          ))}
                          {s.desired_industries.length > 2 && (
                            <span className="text-xs text-gray-400">+{s.desired_industries.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <PhaseBadge phase={s.phase} />
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs">
                        {new Date(s.created_at).toLocaleDateString("ja-JP")}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </main>

      {selected && (
        <StudentDetailModal
          student={selected}
          onClose={() => setSelected(null)}
          onSaved={(updated) => {
            setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
            setSelected(null);
          }}
        />
      )}
    </div>
  );
}

const PHASE_COLORS: Record<string, string> = {
  診断済み: "bg-gray-100 text-gray-600",
  面談調整中: "bg-amber-100 text-amber-700",
  面談済み: "bg-sky-100 text-sky-700",
  企業紹介中: "bg-indigo-100 text-indigo-700",
  送客済み: "bg-fuchsia-100 text-fuchsia-700",
  "内定・成約": "bg-emerald-100 text-emerald-700",
  保留: "bg-gray-100 text-gray-500",
  辞退: "bg-red-100 text-red-600",
};

function PhaseBadge({ phase }: { phase: string }) {
  const style = PHASE_COLORS[phase] ?? "bg-gray-100 text-gray-600";
  return <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${style}`}>{phase}</span>;
}
