// What Phoenix can do.
//
// The model reads the names and the descriptions, and picks one. Then our code runs it.
// The learner always comes from their login. The model never gets to say who's asking.

import type { Learner } from "./learners.ts";
import { findSession, listSessions, saveSession } from "./sessions.ts";
import { countStreak } from "./streak.ts";
import { formatMinutes, minutesThisWeek } from "./week.ts";

export type Input = { topic?: string; minutes?: number; id?: number };
export type Tool = {
  description: string;
  file: string; // Where the real work happens. The page shows it.
  run: (learner: Learner, input: Input) => Promise<object>;
  words?: string[]; // For tools that you add. The practice model picks your tool when it sees one of these words.
};

export const tools: Record<string, Tool> = {
  save_session: {
    description: "Save what the learner studied, and for how many minutes",
    file: "sessions.ts",
    run: async (learner, input) => {
      await saveSession(learner.id, String(input.topic), Number(input.minutes), crypto.randomUUID());
      return { saved: true };
    },
  },

  get_streak: {
    description: "How many days in a row the learner has studied",
    file: "streak.ts",
    run: async (learner) => ({ days: countStreak(await listSessions(learner.id)) }),
  },

  list_sessions: {
    description: "Everything the learner has studied, newest first",
    file: "sessions.ts",
    run: async (learner) => (await listSessions(learner.id)).map(({ id, day, topic, minutes }) => ({ id, day, topic, minutes })),
  },

  open_session: {
    description: "Open one session by its number",
    file: "sessions.ts",
    run: async (learner, input) => (await findSession(String(input.id), learner.id)) ?? { error: "Session not found" },
  },

  // PHX-119: give Phoenix a tool for the week, and call it get_week.
};
