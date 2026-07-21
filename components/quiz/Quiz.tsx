"use client";

import { useEffect, useReducer, useState } from "react";
import { QuizQuestion, QuizAnswer, scoreQuiz } from "./quiz-logic";
import { shuffleQuestionChoices } from "./quiz-shuffle";

type ShuffleAction = { type: "shuffle"; randomValues: number[][] };

// Randomness lives here, outside the reducer: values are sampled once
// client-side (see the mount effect below) and passed in by value, so the
// reducer itself stays a pure function of (state, action) — the same
// "randomness sampled outside pure logic" convention used elsewhere in this
// codebase (e.g. RaftElectionAnimation.tsx's sampleGrantedVotes).
function shuffleReducer(
  state: QuizQuestion[],
  action: ShuffleAction
): QuizQuestion[] {
  return state.map((q, i) => shuffleQuestionChoices(q, action.randomValues[i]));
}

export function Quiz({
  chapterSlug,
  questions: initialQuestions,
  onComplete,
}: {
  chapterSlug: string;
  questions: QuizQuestion[];
  onComplete?: (result: ReturnType<typeof scoreQuiz>) => void;
}) {
  // Starts as the original, unshuffled order so server-rendered HTML and the
  // client's first render match exactly. The real shuffle is applied
  // client-side after mount, below.
  const [questions, dispatchShuffle] = useReducer(shuffleReducer, initialQuestions);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    dispatchShuffle({
      type: "shuffle",
      randomValues: initialQuestions.map((q) => q.choices.map(() => Math.random())),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
