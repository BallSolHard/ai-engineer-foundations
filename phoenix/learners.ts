// The people who can log in to Phoenix. They're all made up.
//
// This isn't a real login. A pass here is just a word, so anybody who can guess it can be Amara.
// That's fine for a course. It would never be fine for real learners.

export type Learner = { id: number; name: string; pass: string };

const names = ["Amara", "Ben", "Chloe", "Diego", "Esi", "Farah", "Grace", "Hugo"];

export const learners: Learner[] = names.map((name, i) => ({ id: i + 1, name, pass: `pass-${name.toLowerCase()}` }));

export function whoHas(pass: string): Learner | undefined {
  return learners.find((learner) => learner.pass === pass);
}
