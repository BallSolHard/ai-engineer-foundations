// CHALLENGE 11 · Write one · Tests
//
// This function finds a learner's longest session, in minutes.
export function longestSession(minutes: number[]): number {
  let longest = minutes[0];
  for (const session of minutes) {
    if (session > longest) {
      longest = session;
    }
  }
  return longest;
}

// 1. Write tests for it. Each one is the list you give it, and the answer you expect.
//    The first is done. Add at least two more, and make one of them a learner with no sessions yet: []
export const myTests = [
  { give: [25, 60, 40], expect: 60 },
];

// 2. A learner with no sessions should get 0. Run the check, watch your test fail,
//    then fix the function above.
