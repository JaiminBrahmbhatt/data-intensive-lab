"use client";

import { useEffect, useReducer, useState } from "react";
import { RadioList, RadioListItem, Button } from "@astryxdesign/core";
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
            <RadioList
              label={q.prompt}
              isLabelHidden
              // stable group name; without it Astryx auto-generates one via
              // useId that isn't tied to the question and can shift on rerender
              htmlName={q.id}
              value={answer !== undefined ? String(answer.selectedIndex) : ""}
              onChange={(value) => select(q.id, Number(value))}
              isDisabled={submitted}
            >
              {q.choices.map((choice, i) => (
                <RadioListItem key={i} label={choice} value={String(i)} />
              ))}
            </RadioList>
            {submitted && (
              <p className={isCorrect ? "text-success" : "text-error"}>
                {isCorrect ? "Correct." : "Incorrect."} {q.explanation}
              </p>
            )}
          </div>
        );
      })}
      {!submitted && <Button label="Submit" variant="primary" onClick={submit} />}
      {result && (
        <p className="font-semibold">
          Score: {result.correctCount} / {result.total}
        </p>
      )}
    </div>
  );
}
