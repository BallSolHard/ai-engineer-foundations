// CHALLENGE 1 · Finish one · Values and types
//
// Ben has already studied for 5 minutes. That's a real number: 5.
// Now he types 10 into Phoenix's form. Everything that comes from a form arrives as text: "10".
//
// 1. Before you run anything, guess what "10" + 5 gives. Write your guess between the quotation marks.
export const myGuess = "";

// 2. Now fix the function, so addToToday("10", 5) gives the number 15.
//    Hint: Number("10") turns text into a number.
export function addToToday(typed: string, alreadyDone: number): number {
  return typed + alreadyDone; // ← this line is wrong
}

// Phoenix has to do this too. Look for Number(body.minutes) in phoenix/server.ts
