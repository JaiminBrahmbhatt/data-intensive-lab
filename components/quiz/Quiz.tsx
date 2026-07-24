"use client";

import { useEffect, useReducer, useState } from "react";
import { RadioList, RadioListItem, Button, Badge } from "@astryxdesign/core";
import { QuizQuestion, QuizAnswer, scoreQuiz } from "./quiz-logic";
import { shuffleQuestionChoices } from "./quiz-shuffle";

type ShuffleAction = { type: "shuffle"; randomValues: number[][] };

// Randomness lives here, outside the reducer: values are sampled once
// client-side (see the mount effect below, and the retake handler) and
// passed in by value, so the reducer itself stays a pure function of
// (state, action) — the same "randomness sampled outside pure logic"
// convention used elsewhere in this codebase (e.g. RaftElectionAnimation.tsx's
// sampleGrantedVotes).
function shuffleReducer(
  state: QuizQuestion[],
  action: ShuffleAction
): QuizQuestion[] {
  return state.map((q, i) => shuffleQuestionChoices(q, action.randomValues[i]));
}

function sampleShuffle(questions: QuizQuestion[]): ShuffleAction {
  return {
    type: "shuffle",
    randomValues: questions.map((q) => q.choices.map(() => Math.random())),
  };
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
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);

  useEffect(() => {
    dispatchShuffle(sampleShuffle(initialQuestions));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finished = currentIndex >= questions.length;
  const currentQuestion = finished ? null : questions[currentIndex];
  const currentAnswer = currentQuestion
    ? answers.find((a) => a.questionId === currentQuestion.id)
    : undefined;
  const isLastQuestion = currentIndex === questions.length - 1;

  const select = (questionId: string, selectedIndex: number) => {
    setAnswers((prev) => [...prev, { questionId, selectedIndex }]);
  };

  const advance = () => {
    if (isLastQuestion) {
      onComplete?.(scoreQuiz(questions, answers));
    }
    setCurrentIndex((i) => i + 1);
  };

  const retake = () => {
    setCurrentIndex(0);
    setAnswers([]);
    dispatchShuffle(sampleShuffle(initialQuestions));
  };

  const result = finished ? scoreQuiz(questions, answers) : null;

  return (
    <div className="space-y-6" data-testid={`quiz-${chapterSlug}`}>
      {currentQuestion && (
        <div className="space-y-4">
          <Badge
            variant="neutral"
            label={`Question ${currentIndex + 1} of ${questions.length}`}
          />
          <p className="text-xl">{currentQuestion.prompt}</p>
          <RadioList
            label={currentQuestion.prompt}
            isLabelHidden
            // stable group name; without it Astryx auto-generates one via
            // useId that isn't tied to the question and can shift on rerender
            htmlName={currentQuestion.id}
            value={currentAnswer !== undefined ? String(currentAnswer.selectedIndex) : ""}
            onChange={(value) => select(currentQuestion.id, Number(value))}
            isDisabled={currentAnswer !== undefined}
          >
            {currentQuestion.choices.map((choice, i) => {
              const revealed = currentAnswer !== undefined;
              const isCorrectChoice = i === currentQuestion.correctIndex;
              const isUserWrongPick =
                revealed && currentAnswer!.selectedIndex === i && !isCorrectChoice;
              return (
                <RadioListItem
                  key={i}
                  label={choice}
                  value={String(i)}
                  className={`border-2 p-3 ${
                    revealed && isCorrectChoice
                      ? "border-[color:var(--color-accent)] bg-[color:var(--color-accent-muted)]"
                      : isUserWrongPick
                        ? "border-[color:var(--color-border-strong)] bg-muted"
                        : "border-[color:transparent]"
                  }`}
                />
              );
            })}
          </RadioList>
          {currentAnswer !== undefined && (
            <Button
              label={isLastQuestion ? "See results" : "Next question"}
              variant="primary"
              onClick={advance}
            />
          )}
        </div>
      )}
      {result && (
        <div className="space-y-3">
          <span className="block text-[13px] uppercase tracking-[0.08em] text-accent">
            Results
          </span>
          <p className="font-heading font-extrabold text-[44px]">
            {result.correctCount} / {result.total}
          </p>
          <p className="text-secondary">
            Review the flashcards below to lock in the key terms.
          </p>
          <Button label="Retake quiz" variant="secondary" onClick={retake} />
        </div>
      )}
    </div>
  );
}
