// The agent. It's a model, a loop and some tools, and that's all an agent is.
//
// The model decides what to do next. Our code does it, and tells the model what happened.
// Round and round, until the model has an answer.

import type { Learner } from "./learners.ts";
import { think } from "./model.ts";
import type { Step } from "./model.ts";
import { tools } from "./tools.ts";

const mostSteps = 5; // Without a limit, an agent that gets confused never stops.

// Gives back what went wrong, if anything did, so that the server can put it in the log.
export async function runAgent(learner: Learner, message: string, tell: (event: object) => void): Promise<string> {
  const soFar: Step[] = [];
  let problem = "";

  while (soFar.length < mostSteps) {
    const next = await think(message, soFar, tools);
    if ("answer" in next) {
      tell({ type: "answer", text: next.answer });
      return problem;
    }

    const tool = tools[next.tool];
    tell({ type: "tool", name: next.tool, why: next.why, input: next.input, file: tool.file });

    const started = performance.now();
    let result: object;
    try {
      result = await tool.run(learner, next.input);
    } catch (error) {
      problem = (error as Error).message;
      result = { error: problem };
    }
    tell({ type: "result", result, ms: Math.max(1, Math.round(performance.now() - started)) });
    soFar.push({ tool: next.tool, result });
  }

  tell({ type: "answer", text: "I've tried five things, and I still don't have an answer. So I've stopped." });
  return problem;
}
