// What happens in the learner's browser.

const learner = document.querySelector("#learner");
const form = document.querySelector("#save");
const message = document.querySelector("#message");

async function ask(path, options = {}) {
  return fetch(path, {
    ...options,
    headers: { "content-type": "application/json", authorization: learner.value },
  });
}

async function showDashboard() {
  const answer = await ask("/api/me");
  const me = await answer.json();
  document.querySelector("#hello").textContent = `Hello, ${me.name}`;
  document.querySelector("#streak").textContent = me.streak;

  // On AWS there's more than one copy of Phoenix. This says which one answered.
  const release = answer.headers.get("x-release");
  document.querySelector("#copy").textContent = release && release !== "local" ? `Release ${release}. Copy ${answer.headers.get("x-copy")} answered.` : "";

  // PHX-118: ask your new route for this week's minutes, and show them in the #week line.

  const sessions = await (await ask("/api/sessions")).json();
  const list = document.querySelector("#sessions");
  list.replaceChildren();
  for (const session of sessions) {
    const item = document.createElement("li");
    item.textContent = `${session.day} · ${session.topic} · ${session.minutes} min`;
    list.append(item);
  }
}

// Every session gets its own ID before it's sent. If the learner has to press Save again, it's the same ID,
// so the backend can tell that it's the same session.
let saveId = crypto.randomUUID();

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await ask("/api/sessions", {
    method: "POST",
    body: JSON.stringify({ topic: form.topic.value, minutes: form.minutes.value, saveId }),
  });
  message.textContent = "Saved ✓";
  saveId = crypto.randomUUID();
  form.topic.value = "";
  showDashboard();
});

learner.addEventListener("change", () => {
  message.textContent = "";
  showDashboard();
});
showDashboard();
