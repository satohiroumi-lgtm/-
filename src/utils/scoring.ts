import { QUESTIONS } from "../data/questions";
import type { AxisKey, Letter, TypeCode } from "../data/types";
import { AXES } from "../data/types";

export type Answers = Record<number, Letter>;

export function computeType(answers: Answers): TypeCode {
  const scores: Record<AxisKey, Record<Letter, number>> = {
    EI: { E: 0, I: 0 } as Record<Letter, number>,
    SN: { S: 0, N: 0 } as Record<Letter, number>,
    TF: { T: 0, F: 0 } as Record<Letter, number>,
    JP: { J: 0, P: 0 } as Record<Letter, number>,
  };

  for (const question of QUESTIONS) {
    const letter = answers[question.id];
    if (!letter) continue;
    scores[question.axis][letter] = (scores[question.axis][letter] ?? 0) + 1;
  }

  const resultLetters = AXES.map((axis) => {
    const left = scores[axis.key][axis.left.letter] ?? 0;
    const right = scores[axis.key][axis.right.letter] ?? 0;
    return left >= right ? axis.left.letter : axis.right.letter;
  });

  return resultLetters.join("") as TypeCode;
}

export function isComplete(answers: Answers): boolean {
  return QUESTIONS.every((q) => Boolean(answers[q.id]));
}

export function progress(answers: Answers): number {
  return Math.round((Object.keys(answers).length / QUESTIONS.length) * 100);
}
