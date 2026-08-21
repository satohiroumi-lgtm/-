import { useState } from "react";
import { Link } from "react-router-dom";
import Landing from "./Landing";
import Quiz from "./Quiz";
import IntakeForm from "./IntakeForm";
import Result from "./Result";
import { computeType } from "../utils/scoring";
import type { Answers } from "../utils/scoring";
import type { TypeCode } from "../data/types";

type Screen = "landing" | "quiz" | "intake" | "result";

export default function StudentFlow() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [typeCode, setTypeCode] = useState<TypeCode | null>(null);

  function handleQuizComplete(answers: Answers) {
    setTypeCode(computeType(answers));
    setScreen("intake");
    window.scrollTo({ top: 0 });
  }

  function handleIntakeDone() {
    setScreen("result");
    window.scrollTo({ top: 0 });
  }

  function handleRetake() {
    setTypeCode(null);
    setScreen("landing");
    window.scrollTo({ top: 0 });
  }

  return (
    <div>
      {screen === "landing" && <Landing onStart={() => setScreen("quiz")} />}
      {screen === "quiz" && <Quiz onComplete={handleQuizComplete} />}
      {screen === "intake" && typeCode && (
        <IntakeForm typeCode={typeCode} onDone={handleIntakeDone} />
      )}
      {screen === "result" && typeCode && <Result typeCode={typeCode} onRetake={handleRetake} />}

      {screen === "landing" && (
        <div className="text-center py-6 bg-sky-50">
          <Link to="/admin/login" className="text-xs text-gray-300 hover:text-gray-400">
            管理者ログイン
          </Link>
        </div>
      )}
    </div>
  );
}
