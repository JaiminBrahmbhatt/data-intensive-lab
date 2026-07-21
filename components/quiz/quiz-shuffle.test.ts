import { describe, it, expect } from "vitest";
import { shuffleQuestionChoices } from "./quiz-shuffle";
import { QuizQuestion } from "./quiz-logic";

describe("shuffleQuestionChoices", () => {
  it("relocates correctIndex to wherever the originally-correct choice lands", () => {
    const question: QuizQuestion = {
      id: "q1",
      prompt: "Which is correct?",
      choices: ["Alpha", "Beta", "Gamma"],
      correctIndex: 0,
      explanation: "Alpha is correct.",
    };
    // Fisher-Yates from i = length-1 down to 1:
    // i=2: j = floor(r[2] * 3); i=1: j = floor(r[1] * 2)
    const result = shuffleQuestionChoices(question, [0, 0.9, 0.1]);
    expect(result.choices[result.correctIndex]).toBe(question.choices[0]);
  });

  it("does not mutate the input question's choices array", () => {
    const question: QuizQuestion = {
      id: "q1",
      prompt: "Which is correct?",
      choices: ["Alpha", "Beta", "Gamma"],
      correctIndex: 0,
      explanation: "Alpha is correct.",
    };
    const originalChoices = [...question.choices];
    shuffleQuestionChoices(question, [0, 0.9, 0.1]);
    expect(question.choices).toEqual(originalChoices);
  });

  it("actually reorders a 4+ choice question and keeps correctIndex pointing at the right choice", () => {
    const question: QuizQuestion = {
      id: "q2",
      prompt: "Pick the right one",
      choices: ["A", "B", "C", "D", "E"],
      correctIndex: 2, // "C"
      explanation: "C is correct.",
    };
    const result = shuffleQuestionChoices(question, [0, 0.1, 0.2, 0.3, 0.1]);
    expect(result.choices).not.toEqual(question.choices);
    expect(result.choices[result.correctIndex]).toBe("C");
    expect(result.choices.slice().sort()).toEqual([...question.choices].sort());
  });

  it("preserves other question fields", () => {
    const question: QuizQuestion = {
      id: "q3",
      prompt: "Prompt text",
      choices: ["X", "Y"],
      correctIndex: 1,
      explanation: "Because Y.",
    };
    const result = shuffleQuestionChoices(question, [0, 0]);
    expect(result.id).toBe("q3");
    expect(result.prompt).toBe("Prompt text");
    expect(result.explanation).toBe("Because Y.");
  });
});
