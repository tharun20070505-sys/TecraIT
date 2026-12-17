export const modes = [
  "Daily challenge",
  "Python",
  "JavaScript",
  "Technical assessment",
] as const;
export type Question = { prompt: string; code?: string; choices: string[] };
export type Test = { title: string; items: Question[] };
export type Result = {
  score: number;
  review: { answer: string; why: string }[];
};
export type Board = {
  rows: { name: string; score: number }[];
  me: string;
  offline?: boolean;
};
