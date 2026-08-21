import CharacterAvatar from "./CharacterAvatar";
import { TYPE_LIST } from "../data/types";

interface Props {
  onStart: () => void;
}

const PREVIEW_TYPES = [TYPE_LIST[2], TYPE_LIST[6], TYPE_LIST[9], TYPE_LIST[13]];

export default function Landing({ onStart }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-fuchsia-50 via-white to-sky-50">
      <header className="max-w-3xl mx-auto px-6 pt-14 pb-10 text-center">
        <p className="inline-block rounded-full bg-fuchsia-100 text-fuchsia-700 text-sm font-semibold px-4 py-1 mb-5">
          就活生向け 無料タイプ診断
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-snug">
          あなたの「就活タイプ」を診断して、
          <br className="hidden sm:block" />
          ぴったりの企業に出会おう
        </h1>
        <p className="mt-4 text-gray-600 leading-relaxed">
          20の質問に答えるだけで、16種類の「就活キャラクター」からあなたのタイプを診断。
          <br className="hidden sm:block" />
          強み・向いている業界職種・面接での立ち回りのコツまで、就活に必要な情報がまとめてわかります。
        </p>

        <div className="mt-8 flex justify-center gap-3 flex-wrap">
          {PREVIEW_TYPES.map((t) => (
            <div key={t.code} className="flex flex-col items-center gap-1">
              <CharacterAvatar emoji={t.emoji} theme={t.theme} size={72} />
              <span className="text-xs text-gray-500">{t.name}</span>
            </div>
          ))}
        </div>

        <button
          onClick={onStart}
          className="mt-10 inline-flex items-center justify-center rounded-full bg-fuchsia-600 hover:bg-fuchsia-700 transition-colors text-white font-bold text-lg px-10 py-4 shadow-lg shadow-fuchsia-200"
        >
          診断をはじめる（約3分）
        </button>
        <p className="mt-3 text-xs text-gray-400">登録不要・何度でも無料で診断できます</p>
      </header>

      <section className="max-w-4xl mx-auto px-6 py-12 grid sm:grid-cols-3 gap-6">
        <FeatureCard
          icon="🧭"
          title="自分のタイプがわかる"
          text="16種類のキャラクターから、あなたの価値観や働き方の傾向を診断します。"
        />
        <FeatureCard
          icon="📋"
          title="就活情報がまとまる"
          text="強み・注意点・向いている業界職種・面接のコツまで一気に把握できます。"
        />
        <FeatureCard
          icon="🏢"
          title="企業マッチング"
          text="診断結果に合わせて、相性の良さそうな企業をピックアップして紹介します。"
        />
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-left">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="font-bold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{text}</p>
    </div>
  );
}
