import { QuizQuestion } from "./quiz-logic";

// Pure Fisher-Yates shuffle: randomness is sampled by the caller and passed
// in as `randomValues`, so this function itself is deterministic and
// unit-testable, following this codebase's "randomness sampled outside pure
// logic" convention (see RaftElectionAnimation.tsx / sampleGrantedVotes).
export function shuffleQuestionChoices(
  question: QuizQuestion,
  randomValues: number[]
): QuizQuestion {
  const indices = question.choices.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(randomValues[i] * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const choices = indices.map((i) => question.choices[i]);
  const correctIndex = indices.indexOf(question.correctIndex);
  return { ...question, choices, correctIndex };
}
