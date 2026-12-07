import type { Question } from "../demo-lessons";
export type Tile = { label: string; value: string; detail?: string };
export type ChartSpec = {
  type: "bars" | "line" | "donut";
  label: string;
  unit: string;
  data: { label: string; value: number; second?: number }[];
  series?: [string, string];
  interactive?: boolean;
};
export type ThesisSpec = {
  assets: string[];
  postures: string[];
  roles: string[];
  validAssets: string[];
  validRoles: string[];
};
export type DeckSlide = {
  title: string;
  points: string[];
  tiles?: Tile[];
  layout?: "outcomes" | "grid" | "comparison" | "flow" | "trap" | "guide" | "summary";
  chart?: ChartSpec;
  diagram?: "radar" | "valuation" | "franking";
  table?: { caption: string; columns: string[]; rows: string[][] };
  sources?: { label: string; url: string }[];
  thesis?: ThesisSpec;
  visual?: "exchange" | "ownership" | "risk";
  question?: Question;
  kind?: "reflect" | "mastery" | "mission";
  mission?: { steps: string[]; to: "/portfolio" | "/radar" | "/watchlist" | "/competition" };
};
export type LessonDeck = { full: boolean; slides: DeckSlide[]; mastery: Question[] };
export const question = (
  prompt: string,
  options: string[],
  answer: number,
  explanation: string,
): Question => ({ prompt, options, answer, explanation });
