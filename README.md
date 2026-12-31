# AI Engineer Foundations

This is the code that you work on for your first four weeks.

You join a company called **StudyTech AI**. It makes one thing: **Phoenix**, an AI agent that helps people keep studying. You fix it, you build on it, you design it for a crowd, and you put it live on AWS, with your own idea in it.

(StudyTech AI, Brightway Delivery and everyone in them are made up for this course. The code, the tickets, and the way you'll work are real.)

**Start here:** [Get your machine ready](week-1/tickets/get-your-machine-ready.md)

## How every ticket works

1. `npm run ticket 101` starts it. You get a clean branch, and it tells you what you're building.
2. Read the ticket, and build it. The steps are there if you want them. If you don't need them, go straight from the goal.
3. `npm run check 101` tells you what's left. When it's all green, it prints exactly what to type to send it in.
4. Merge it. Then type `npm run done`, and it's ticked off your list.

**Stuck for ten minutes?** `npm run stuck 101`. It writes a message for you, with your ticket, your code and the error in it. Paste that into any free AI chat, and it asks you questions until you're moving again.

## Your tickets

Every one of them builds one thing that you can see.

**Week 1 · Your first day**

| Ticket | What you build |
| --- | --- |
| [Get your machine ready](week-1/tickets/get-your-machine-ready.md) | A laptop that can run real software |
| [Sorry we missed you](week-1/tickets/sorry-we-missed-you.md) | A message that tells a real customer what to do next |
| [Your first day: make Phoenix say hello](week-1/tickets/first-day.md) | A first screen that helps a brand-new learner |

**Week 2 · Phoenix's code**

| Ticket | What you build |
| --- | --- |
| [PHX-101](week-2/tickets/PHX-101.md) · Fix the streak | A streak that counts the day you studied |
| [PHX-118](week-2/tickets/PHX-118.md) · Put their week on the page | Your first feature: a learner's whole week, on the page |
| [PHX-119](week-2/tickets/PHX-119.md) · Teach Phoenix a new trick | A new tool, so that Phoenix can talk about it |
| [PHX-207](week-2/tickets/PHX-207.md) · Lock the door | A lock, so that nobody can open somebody else's work |
| [PHX-214](week-2/tickets/PHX-214.md) · Stop losing people's work | A save that never says Saved when it isn't |
| [PHX-215](week-2/tickets/PHX-215.md) · Write the test that catches it | An alarm that goes off if that bug ever comes back |

**Week 3 · Phoenix on AWS, by hand**

| Ticket | What you build |
| --- | --- |
| [PHX-305](week-3/tickets/PHX-305.md) · Write the permissions | Two short rules: what Phoenix can touch, and what the AI can |
| [PHX-312](week-3/tickets/PHX-312.md) · Build a network by hand | Your own network on AWS, one piece at a time, on real AWS |
| [PHX-313](week-3/tickets/PHX-313.md) · Put Phoenix on a real server | A computer on the internet, with Phoenix on it, on real AWS |
| [PHX-316](week-3/tickets/PHX-316.md) · Make it fast for 10,000 learners | An index, so that nobody waits |
| [PHX-320](week-3/tickets/PHX-320.md) · Fix the AI's design | A design that survives a building going dark, for less than $400 a month |

**Week 4 · Live**

| Ticket | What you build |
| --- | --- |
| [PHX-401](week-4/tickets/PHX-401.md) · Build a bucket with code | A bucket on AWS, from a file that you wrote, on real AWS |
| [PHX-409](week-4/tickets/PHX-409.md) · Make the pipeline say no | A pipeline that stops a bad change |
| [PHX-417](week-4/tickets/PHX-417.md) · Take Phoenix live | Phoenix on the internet, as two copies that back each other up, on real AWS |
| [PHX-420](week-4/tickets/PHX-420.md) · Get learners saving again | A way back, on a very bad evening |
| [PHX-421](week-4/tickets/PHX-421.md) · Build the alarm that should've rung | The alarm that should've rung |
| [PHX-430](week-4/tickets/PHX-430.md) · Build what a learner asked for | A new tool that a learner really asked for |
| [PHX-431](week-4/tickets/PHX-431.md) · Put your own feature live | Your own feature, on your own phone, on real AWS |

**Weeks 5 to 12** are locked for now.

**Want more?** `npm run practice` lists the extras: coding challenges, drawings, Python, broken networks. If you're new to code, do the challenges. Everybody else can skip all of it. Weeks 2 and 3 each have a hard one too. `npm run check` lists those.

## The commands

Type them in the top folder. This one.

| Type this | What it does |
| --- | --- |
| `npm start` | Starts Phoenix, at http://localhost:3000 |
| `npm run done` | Finds everything that you've merged, and ticks it off your list in the app |
| `npm run company` | Opens StudyTech AI's own site, at http://localhost:4000 |
| `npm run ticket 101` | Starts a ticket |
| `npm run check 101` | Checks it. On its own, `npm run check` lists them all |
| `npm run stuck 101` | Gets you help |
| `npm test` | Runs the tests that you've written |
| `npm run reset` | Puts Phoenix's learners back to how they started. Stop Phoenix first |

**You need two terminals.** The first one runs Phoenix. Type `npm start`, and leave it. It looks like nothing's happening, and that's right. The second one's for everything else.

**Changed a file that ends in `.ts`?** In the first terminal, press Control and C, and type `npm start` again. Changed something in `public`? Just reload the page.

**In a mess?** `git restore .` takes you back to your last commit. You can't break anything for good.

## What's in here

| Folder | What it is |
| --- | --- |
| `phoenix` | **The product.** There's only one Phoenix, and it's yours. What you fix in Week 2 is what goes live in Week 4 |
| `infra` | Phoenix's infrastructure, written down as code. It's for Week 4 |
| `aws` | The commands that put Phoenix on AWS, and take it away again. Read them. There's nothing in there that you couldn't type yourself |
| `company` | The company that you work for, and its site |
| `week-1` to `week-4` | Each week's tickets, the extras, and the checks |

The videos explain each idea at Brightway Delivery, because you know that company from Week 1. Then you build the same thing in Phoenix.

## Keep your proof

Your pull requests are what you'll talk about in interviews. This copy's private. If you make it public later, look through it for AWS account numbers first. Never paste a password or a key anywhere.
