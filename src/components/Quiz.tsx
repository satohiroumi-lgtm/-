import { useState } from "react";
import { QUESTIONS } from "../data/questions";
import type { Answers } from "../utils/scoring";
import type { Letter } from "../data/types";

interface Props {
  onComplete: (answers: Answers) => void;
}

export default function Quiz({ onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});

  const question = QUESTIONS[index];
  const percent = Math.round(((index) / QUESTIONS.length) * 100);

  function select(letter: Letter) {
    const next = { ...answers, [question.id]: letter };
    setAnswers(next);
    if (index + 1 < QUESTIONS.length) {
      setIndex(index + 1);
    } else {
      onComplete(next);
    }
  }

  function goBack() {
    if (index > 0) setIndex(index - 1);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-fuchsia-50 via-white to-sky-50 flex flex-col">
      <div className="max-w-xl w-full mx-auto px-6 pt-10 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
          <span>質問 {index + 1} / {QUESTIONS.length}</span>
          <span>{percent}%</span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-10">
          <div
            className="h-full bg-fuchsia-500 transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 text-center leading-relaxed mb-10">
          {question.prompt}
        </h2>

        <div className="flex flex-col gap-4">
          <OptionButton text={question.optionA.text} onClick={() => select(question.optionA.letter)} />
          <OptionButton text={question.optionB.text} onClick={() => select(question.optionB.letter)} />
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={goBack}
            disabled={index === 0}
            className="text-sm text-gray-400 hover:text-gray-600 disabled:opacity-0 disabled:cursor-default transition-opacity"
          >
            ← 前の質問に戻る
          </button>
        </div>
      </div>
    </div>
  );
}

function OptionButton({ text, onClick }: { text: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left px-6 py-5 rounded-2xl border-2 border-gray-200 bg-white hover:border-fuchsia-400 hover:bg-fuchsia-50 transition-colors font-medium text-gray-800"
    >
      {text}
    </button>
  );
}
