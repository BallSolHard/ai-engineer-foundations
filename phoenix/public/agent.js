// Talking to the agent. The server sends one line for each thing that Phoenix does, and we show it as it happens.

import { growWing } from "/wing.js";

const $ = (name) => document.querySelector(name);
const wing = growWing($("#wing"), $("#streak"));

const make = (tag, text = "", className = "") => {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
};

// Which file did the work? You'll want to know that.
const where = (file, time = "") => {
  const line = make("p", "", "where");
  line.append(make("b", file), time && ` ${time}`);
  return line;
};

// Before anybody's asked for anything, show what Phoenix can use.
async function showTools() {
  const answer = await fetch("/api/tools", { headers: { authorization: $("#learner").value } });
  $("#run-title").textContent = "What it can use";
  $("#steps").replaceChildren(...(await answer.json()).map((tool) => {
    const item = make("li");
    item.append(make("code", tool.name), make("p", tool.description), where(tool.file));
    return item;
  }));
}

async function talk(message) {
  document.body.classList.add("talking");
  $("#ask button").disabled = true;
  $("#talk").append(make("p", message, "me"));
  $("#run-title").textContent = "What it's doing";
  $("#steps").replaceChildren();
  wing.busy(true);

  let step = thinking();
  let said = "";
  try {
    const answer = await fetch("/api/agent", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: $("#learner").value },
      body: JSON.stringify({ message }),
    });
    for await (const event of lines(answer.body)) {
      if (event.type === "tool") step = usingTool(step, event);
      if (event.type === "result") step = toolSaid(step, event);
      if (event.type === "answer") said = event.text;
    }
  } catch {
    // The server stopped, or never answered.
  }
  step.className = said ? "done" : "failed";
  step.replaceChildren(make("p", said ? "It has what it needs, so it answers." : "Phoenix stopped answering."));
  $("#talk").append(make("p", said || "I've lost my connection. Is Phoenix still running?", "phoenix"));
  $("#talk").scrollTop = $("#talk").scrollHeight;
  $("#ask button").disabled = false;
  wing.busy(false);

  // Something may have been saved, so ask the page to look again.
  $("#learner").dispatchEvent(new Event("change"));
}

function thinking() {
  const item = make("li", "", "working");
  item.append(make("p", "Thinking"));
  $("#steps").append(item);
  return item;
}

function usingTool(item, event) {
  const input = Object.keys(event.input).length ? JSON.stringify(event.input) : "";
  item.replaceChildren(make("p", event.why), make("code", event.name));
  if (input) item.append(make("pre", input));
  item.dataset.file = event.file;
  return item;
}

function toolSaid(item, event) {
  item.className = event.result.error ? "failed" : "done";
  item.append(make("pre", `→ ${pretty(event.result)}`), where(item.dataset.file, `${event.ms} ms`));
  item.scrollIntoView({ block: "nearest" });
  return thinking();
}

// A list is easier to read with one thing on each line.
function pretty(result) {
  if (!Array.isArray(result) || !result.length) return JSON.stringify(result);
  return `[\n${result.map((one) => `  ${JSON.stringify(one)}`).join(",\n")}\n]`;
}

async function* lines(body) {
  let text = "";
  const decoder = new TextDecoder();
  for await (const piece of body) {
    text += decoder.decode(piece, { stream: true });
    const whole = text.split("\n");
    text = whole.pop();
    for (const line of whole) yield JSON.parse(line);
  }
}

$("#ask").addEventListener("submit", (event) => {
  event.preventDefault();
  const message = event.target.message.value.trim();
  if (!message || $("#ask button").disabled) return;
  event.target.message.value = "";
  talk(message);
});
for (const idea of document.querySelectorAll("#ideas button")) {
  idea.addEventListener("click", () => { if (!$("#ask button").disabled) talk(idea.textContent); });
}
showTools();
