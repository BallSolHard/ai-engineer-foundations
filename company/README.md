# StudyTech AI

This is the company you work for, from the end of Week 1.
(It's a simulated company, built for this course. The people in it are made up.)

In the top folder, type:

| Type this | What it does |
| --- | --- |
| `npm run company` | Opens StudyTech AI's own site at http://localhost:4000. Stop it with Control and C |
| `npm run done` | Finds everything that you've merged, and ticks it off your list |
| `npm run check first-day` | Checks your first day, and tells you what's next |

The site shows you the team, Phoenix, how it's built, and the handbook. What to do next is on your list, in the Academy's app: https://ai-engineer-academy-amber.vercel.app

## What's in here

| File | What it's for |
| --- | --- |
| `team.json` | The engineers. You add yourself |
| `tickets.ts` | Every ticket, and who asked for it |
| `git.ts` | Reads your Git, so `npm run done` knows what's merged. It only looks |
| `first-day.ts`, `check.ts` | How the first-day list knows what's done |
| `server.ts` | The site's small backend |
| `public` | The site's pages |

It's built like Phoenix: some pages, a small server, and some rules.
