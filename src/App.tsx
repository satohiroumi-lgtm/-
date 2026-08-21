import { useState } from "react";
import Landing from "./components/Landing";
import Quiz from "./components/Quiz";
import Result from "./components/Result";
import { computeType } from "./utils/scoring";
import type { Answers } from "./utils/scoring";
import type { TypeCode } from "./data/types";

type Screen = "landing" | "quiz" | "result";

function App() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [typeCode, setTypeCode] = useState<TypeCode | null>(null);

  function handleComplete(answers: Answers) {
    setTypeCode(computeType(answers));
    setScreen("result");
    window.scrollTo({ top: 0 });
  }

  function handleRetake() {
    setTypeCode(null);
    setScreen("landing");
    window.scrollTo({ top: 0 });
  }

  if (screen === "quiz") {
    return <Quiz onComplete={handleComplete} />;
  }

  if (screen === "result" && typeCode) {
    return <Result typeCode={typeCode} onRetake={handleRetake} />;
  }

  return <Landing onStart={() => setScreen("quiz")} />;
}

export default App;
