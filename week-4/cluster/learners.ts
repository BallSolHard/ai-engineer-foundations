// Pretend learners, using Phoenix the way real ones would.
const people = ["amara", "ben", "chloe", "farah"];
const topics = ["Fractions", "Cell biology", "The Cold War", "French verbs", "Atoms", "Poetry", "Forces"];
let n = 0;

export function startLearners() {
  setInterval(async () => {
    n++;
    const who = people[n % people.length];
    const save = n % 3 === 0;
    try {
      await fetch("http://127.0.0.1:3000/api/sessions", {
        method: save ? "POST" : "GET",
        headers: { authorization: `pass-${who}`, "content-type": "application/json" },
        body: save ? JSON.stringify({ topic: topics[n % topics.length], minutes: 10 + (n % 40), saveId: crypto.randomUUID() }) : undefined,
      });
    } catch {}
  }, 500);
}
