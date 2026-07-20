export type QuizQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
};

export type QuizAnswer = {
  questionId: string;
  selectedIndex: number;
};

export type QuizResult = {
  correctCount: number;
  total: number;
  results: { questionId: string; correct: boolean }[];
};

export function scoreQuiz(
  questions: QuizQuestion[],
  answers: QuizAnswer[]
): QuizResult {
  const results = questions.map((q) => {
    const answer = answers.find((a) => a.questionId === q.id);
    const correct = answer !== undefined && answer.selectedIndex === q.correctIndex;
    return { questionId: q.id, correct };
  });
  const correctCount = results.filter((r) => r.correct).length;
  return { correctCount, total: questions.length, results };
}
