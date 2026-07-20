"use client";

import { useState } from "react";
import { QuizQuestion, QuizAnswer, scoreQuiz } from "./quiz-logic";

export function Quiz({
  chapterSlug,
  questions,
  onComplete,
}: {
  chapterSlug: string;
  questions: QuizQuestion[];
  onComplete?: (result: ReturnType<typeof scoreQuiz>) => void;
}) {
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const select = (questionId: string, selectedIndex: number) => {
    setAnswers((prev) => [
      ...prev.filter((a) => a.questionId !== questionId),
      { questionId, selectedIndex },
    ]);
  };

  const submit = () => {
    setSubmitted(true);
    const result = scoreQuiz(questions, answers);
    onComplete?.(result);
  };

  const result = submitted ? scoreQuiz(questions, answers) : null;

  return (
    <div className="space-y-6" data-testid={`quiz-${chapterSlug}`}>
      {questions.map((q) => {
        const answer = answers.find((a) => a.questionId === q.id);
        const isCorrect = result?.results.find(
          (r) => r.questionId === q.id
        )?.correct;
        return (
          <div key={q.id} className="space-y-2">
            <p className="font-medium">{q.prompt}</p>
            <div className="space-y-1">
              {q.choices.map((choice, i) => (
                <label key={i} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={q.id}
                    checked={answer?.selectedIndex === i}
                    disabled={submitted}
                    onChange={() => select(q.id, i)}
                  />
                  {choice}
                </label>
              ))}
            </div>
            {submitted && (
              <p
                className={
                  isCorrect
                    ? "text-green-700 dark:text-green-400"
                    : "text-red-700 dark:text-red-400"
                }
              >
                {isCorrect ? "Correct." : "Incorrect."} {q.explanation}
              </p>
            )}
          </div>
        );
      })}
      {!submitted && (
        <button
          onClick={submit}
          className="px-4 py-2 bg-orange-600 rounded text-white hover:bg-orange-700"
        >
          Submit
        </button>
      )}
      {result && (
        <p className="font-semibold">
          Score: {result.correctCount} / {result.total}
        </p>
      )}
    </div>
  );
}
