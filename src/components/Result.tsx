import CharacterAvatar from "./CharacterAvatar";
import type { TypeCode } from "../data/types";
import { TYPES } from "../data/types";
import { matchCompanies } from "../data/companies";

interface Props {
  typeCode: TypeCode;
  onRetake: () => void;
}

export default function Result({ typeCode, onRetake }: Props) {
  const type = TYPES[typeCode];
  const companies = matchCompanies(type.industries, type.roles);

  return (
    <div className="min-h-screen bg-gradient-to-b from-fuchsia-50 via-white to-sky-50 pb-16">
      <div className="max-w-2xl mx-auto px-6 pt-12">
        <p className="text-center text-sm font-semibold text-fuchsia-600 mb-2">診断結果</p>

        <div className="flex flex-col items-center text-center mb-8">
          <CharacterAvatar emoji={type.emoji} theme={type.theme} size={180} />
          <p className="mt-4 text-xs tracking-widest text-gray-400 font-mono">{type.code}</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">{type.name}</h1>
          <p className="mt-2 text-gray-600">{type.catchphrase}</p>
        </div>

        <Card title="あなたについて">
          <p className="text-gray-700 leading-relaxed">{type.description}</p>
        </Card>

        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          <Card title="強み 💪">
            <ul className="space-y-2">
              {type.strengths.map((s) => (
                <li key={s} className="text-sm text-gray-700 flex gap-2">
                  <span className="text-fuchsia-500">•</span>
                  {s}
                </li>
              ))}
            </ul>
          </Card>
          <Card title="気をつけたいこと ⚠️">
            <ul className="space-y-2">
              {type.watchouts.map((s) => (
                <li key={s} className="text-sm text-gray-700 flex gap-2">
                  <span className="text-fuchsia-500">•</span>
                  {s}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card title="向いている業界・職種 🏢" className="mt-4">
          <div className="flex flex-wrap gap-2 mb-3">
            {type.industries.map((i) => (
              <Tag key={i}>{i}</Tag>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {type.roles.map((r) => (
              <Tag key={r} variant="role">
                {r}
              </Tag>
            ))}
          </div>
        </Card>

        <Card title="就活で活きる立ち回りのコツ ✨" className="mt-4">
          <ul className="space-y-2">
            {type.tips.map((s) => (
              <li key={s} className="text-sm text-gray-700 flex gap-2">
                <span className="text-fuchsia-500">•</span>
                {s}
              </li>
            ))}
          </ul>
        </Card>

        <div className="mt-10">
          <h2 className="text-lg font-bold text-gray-900 mb-1">あなたと相性の良さそうな企業</h2>
          <p className="text-xs text-gray-400 mb-4">※ 診断タイプに基づくおすすめ表示です（サンプル企業）</p>
          <div className="grid sm:grid-cols-2 gap-4">
            {companies.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col">
                <p className="text-xs text-fuchsia-600 font-semibold mb-1">{c.industry}</p>
                <h3 className="font-bold text-gray-900 mb-1">{c.name}</h3>
                <p className="text-sm text-gray-500 flex-1">{c.catchcopy}</p>
                <button className="mt-4 self-start text-sm font-semibold text-white bg-fuchsia-600 hover:bg-fuchsia-700 transition-colors rounded-full px-4 py-2">
                  企業詳細を見る →
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center gap-3">
          <button
            onClick={onRetake}
            className="text-sm text-gray-500 hover:text-gray-700 underline underline-offset-4"
          >
            もう一度診断する
          </button>
        </div>
      </div>
    </div>
  );
}

function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-6 ${className}`}>
      <h3 className="font-bold text-gray-900 mb-3">{title}</h3>
      {children}
    </div>
  );
}

function Tag({ children, variant = "industry" }: { children: React.ReactNode; variant?: "industry" | "role" }) {
  const styles =
    variant === "industry"
      ? "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200"
      : "bg-sky-50 text-sky-700 border-sky-200";
  return <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${styles}`}>{children}</span>;
}
