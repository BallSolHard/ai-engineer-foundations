// CHALLENGE 12 · Judge one · Tests
//
// Nadia wants to know how many different learners logged a session today.
// An AI wrote this function and two tests. Both tests pass, and it says the work is finished.
type Session = { id: number; learner: string };

export function uniqueLearners(sessions: Session[]): number {
  return sessions.length;
}

export const testsTheAiWrote = [
  { give: [], expect: 0 },
  { give: [{ id: 1, learner: "Amara" }, { id: 2, learner: "Ben" }], expect: 2 },
];

// 1. Add the test it forgot. It should be one that shows the bug.
export const theTestItForgot = { give: [] as Session[], expect: 0 };

// 2. Now fix uniqueLearners. Hint: a Set only keeps one of each thing: new Set(["a", "a"]).size is 1
// sessions.map((s) => s.learner) gives you the list of names.
