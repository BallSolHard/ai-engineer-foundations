// The practice model. It's free, and it runs on your laptop.
//
// A real model reads your words, and works out what you mean. This one looks for a few words that it knows.
// But the job's the same: read the message, look at what's happened so far, and say what to do next.
// That's either one tool to use, or the answer.

import { daysAgo, today } from "./days.ts";
import type { Tool } from "./tools.ts";

export type Step = { tool: string; result: any };
export type Next = { tool: string; why: string; input: { topic?: string; minutes?: number; id?: number } } | { answer: string };

const days = (n: number) => `${n} day${n === 1 ? "" : "s"}`;
const howLongAgo = (day: string) => (day === today() ? "today" : day === daysAgo(1) ? "yesterday" : `on ${day}`);

export async function think(message: string, soFar: Step[], tools: Record<string, Tool>): Promise<Next> {
  await new Promise((done) => setTimeout(done, 550)); // A real one takes a moment too.

  const text = message.trim();
  const found = (tool: string) => soFar.find((step) => step.tool === tool)?.result;

  const minutes = Number(text.match(/(-?\d+)\s*(?:minutes?|mins?|m)\b/i)?.[1]);

  // Tools that you've added yourself. A real model reads the description. This one looks for your words.
  for (const [name, tool] of Object.entries(tools)) {
    if (!tool.words?.some((word) => text.toLowerCase().includes(word.toLowerCase()))) continue;
    const result = found(name);
    if (!result) return { tool: name, why: `This sounds like a job for ${name}.`, input: minutes ? { minutes } : {} };
    if (result.error) return { answer: "Something went wrong when I looked that up, so I won't guess." };
    return { answer: result.say ?? `I used ${name}, but it didn't tell me how to say it. Its result needs a "say".` };
  }

  // "I studied photosynthesis for 25 minutes"
  if (minutes) {
    const topic = topicIn(text);
    if (!topic) return { answer: "Nice. What was it about? Tell me the topic and the minutes, like this: fractions, 25 minutes." };
    const saved = found("save_session");
    if (!saved) return { tool: "save_session", why: "They've told me what they studied, so I'll save it.", input: { topic, minutes } };
    if (saved.error) return { answer: `That didn't save. ${topic}, ${minutes} minutes, isn't in your list, so please don't count on it. Try it again in a minute.` };
    const streak = found("get_streak");
    if (!streak) return { tool: "get_streak", why: "It's saved. They'll want to know if their streak moved.", input: {} };
    return { answer: `Saved. ${topic}, ${minutes} minutes. Your streak is ${days(streak.days)}.` };
  }

  // "Open session 3"
  const id = Number(text.match(/session\s*(?:number\s*)?#?(\d+)/i)?.[1]);
  if (id) {
    const session = found("open_session");
    if (!session) return { tool: "open_session", why: `They want to see session ${id}.`, input: { id } };
    if (session.error) return { answer: `I can't find session ${id} in your sessions.` };
    return { answer: `Session ${session.id}: ${session.topic}, ${session.minutes} minutes, ${howLongAgo(session.day)}.` };
  }

  // "What should I study tonight?"
  if (/\b(plan|tonight|next|should i|recommend)\b/i.test(text)) {
    const sessions = found("list_sessions");
    if (!sessions) return { tool: "list_sessions", why: "To plan their evening, I need to see what they've done lately.", input: {} };
    if (!sessions.length) return { answer: "You haven't saved anything yet, so let's keep it small. Pick one topic, do 10 minutes, and tell me when you're done." };
    const streak = found("get_streak");
    if (!streak) return { tool: "get_streak", why: "Now I'll check if they've got a streak to protect.", input: {} };
    const oldest = sessions.at(-1);
    const newest = sessions[0];
    const second = newest.topic === oldest.topic ? "" : ` Then 15 on ${newest.topic}, while it's fresh.`;
    return { answer: `Here's tonight. Start with 10 minutes on ${oldest.topic}. You last did that ${howLongAgo(oldest.day)}.${second} ${streak.days ? `That keeps your ${streak.days}-day streak going.` : "Do that, and a new streak starts tonight."}` };
  }

  // "How long have I studied this week?"
  if (/\bweek\b/i.test(text)) {
    if (!tools.get_week) return { answer: "I can't tell you that yet. Nobody's given me a tool for it." };
    const week = found("get_week");
    if (!week) return { tool: "get_week", why: "They want the total for this week.", input: {} };
    return { answer: week.error ? "Something went wrong when I added up your week." : `You've studied for ${week.total} in the last 7 days.` };
  }

  // "What's my streak?"
  if (/\b(streak|in a row)\b/i.test(text)) {
    const streak = found("get_streak");
    if (!streak) return { tool: "get_streak", why: "They're asking about their streak. I shouldn't guess, so I'll look it up.", input: {} };
    return { answer: streak.days ? `Your streak is ${days(streak.days)}. Keep it going.` : "Your streak is 0 days." };
  }

  // "What have I studied?"
  if (/\b(sessions?|studied|history|list|done)\b/i.test(text)) {
    const sessions = found("list_sessions");
    if (!sessions) return { tool: "list_sessions", why: "They want to see their sessions.", input: {} };
    if (!sessions.length) return { answer: "There's nothing in your list yet." };
    const latest = sessions.slice(0, 3).map((s: { topic: string; minutes: number }) => `${s.topic}, ${s.minutes} minutes`).join(". ");
    return { answer: `You've got ${sessions.length} saved. The latest: ${latest}.` };
  }

  return { answer: "I can save what you've studied, check your streak, look through your sessions, and plan your evening. Which one do you need?" };
}

// Find the topic in "I studied Newton's laws for 35 minutes", or in "35 minutes of Newton's laws".
function topicIn(text: string): string {
  const topic = text
    .replace(/(?:for\s+)?-?\d+\s*(?:minutes?|mins?|m)\b/i, " ")
    .replace(/^\s*(?:hey|hi|ok|okay)?[\s,]*(?:phoenix)?[\s,]*(?:please\s+)?(?:i(?:'ve|’ve| have)?\s+)?(?:just\s+)?(?:studied|did|done|revised|practiced|read(?: about)?|log|save|add)?\s*/i, "")
    .replace(/^\s*(?:of|on|about|some)\s+/i, "")
    .replace(/\s+(?:today|tonight|this evening|just now)\b/i, "")
    .replace(/\s+/g, " ")
    .replace(/^[\s,.:;-]+|[\s,.:;!-]+$/g, "");
  return topic.charAt(0).toUpperCase() + topic.slice(1);
}
