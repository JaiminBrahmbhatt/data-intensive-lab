import { describe, it, expect } from "vitest";
import { scoreQuiz, QuizQuestion, QuizAnswer } from "./quiz-logic";

describe("scoreQuiz", () => {
  const questions: QuizQuestion[] = [
    {
      id: "q1",
      prompt: "What does the R in N/W/R quorum stand for?",
      choices: ["Replicas", "Reads", "Recovery"],
      correctIndex: 1,
      explanation: "R is the number of nodes that must acknowledge a read.",
    },
    {
      id: "q2",
      prompt: "Synchronous replication guarantees the follower is...",
      choices: ["Eventually consistent", "Up to date before the write returns"],
      correctIndex: 1,
      explanation:
        "Synchronous replication blocks the write until the follower confirms.",
    },
  ];

  it("counts correct and incorrect answers", () => {
    const answers: QuizAnswer[] = [
      { questionId: "q1", selectedIndex: 1 },
      { questionId: "q2", selectedIndex: 0 },
    ];
    const result = scoreQuiz(questions, answers);
    expect(result.correctCount).toBe(1);
    expect(result.total).toBe(2);
    expect(result.results).toEqual([
      { questionId: "q1", correct: true },
      { questionId: "q2", correct: false },
    ]);
  });

  it("treats unanswered questions as incorrect, not throwing", () => {
    const result = scoreQuiz(questions, []);
    expect(result.correctCount).toBe(0);
    expect(result.results).toHaveLength(2);
  });
});
