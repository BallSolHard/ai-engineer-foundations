# Week 2: Phoenix's code

This week, you change Phoenix for the first time. By the end of it, you've fixed three bugs, built a feature, and given an AI agent a new tool.

Type every command in the top folder. There's nothing to install.

| Ticket | What you build | About |
| --- | --- | --- |
| [PHX-101](tickets/PHX-101.md) · Fix the streak | A streak that counts the day you studied | 15 min |
| [PHX-118](tickets/PHX-118.md) · Put their week on the page | Your first feature: a learner's whole week, on the page | 25 min |
| [PHX-119](tickets/PHX-119.md) · Teach Phoenix a new trick | A new tool, so that Phoenix can talk about it | 15 min |
| [PHX-207](tickets/PHX-207.md) · Lock the door | A lock, so that nobody can open somebody else's work | 15 min |
| [PHX-214](tickets/PHX-214.md) · Stop losing people's work | A save that never says Saved when it isn't | 30 min |
| [PHX-215](tickets/PHX-215.md) · Write the test that catches it | An alarm that goes off if that bug ever comes back | 15 min |

`npm run ticket 101` starts one, `npm run check 101` checks it, and `npm run stuck 101` gets you help.

## Want more?

None of this is needed for next week.

| Extra | What it is | About |
| --- | --- | --- |
| [challenges](practice/challenges) | Twelve small pieces of code. **New to code? Do these** | 5 min each |
| [find-it](practice/find-it/my-answers.ts) | Fourteen questions about Phoenix's code | 1 min each |
| [follow the click](practice/follow-the-click.md) | Watch one save go all the way through | 15 min |
| [count](practice/count) | Who lost work? Ask the database | 5 min |
| [python-2](practice/python/README.md) | The streak, in Python | 10 min |
| `npm run review 214` | Two people at the company ask you about your change. It works for 118 too | 10 min |
| [PHX-214, harder](tickets/PHX-214-harder.md) | The answer got lost, so they pressed Save again | 45 min |

`npm run practice find-it` checks one of them.

## Where things are

| File | What it's for |
| --- | --- |
| `phoenix/public` | The page that the learner sees |
| `phoenix/server.ts` | The backend. It receives requests and sends back answers |
| `phoenix/agent.ts` | The loop that makes Phoenix an agent |
| `phoenix/model.ts` | The practice model. It picks what to do next |
| `phoenix/tools.ts` | What the agent's allowed to do |
| `phoenix/sessions.ts` | Reading and saving study sessions |
| `phoenix/streak.ts` | The streak rule |
| `phoenix/week.ts` | Adds up a learner's week. It's waiting for you, in PHX-118 |
| `phoenix/database.ts` | Makes the database, and adds some learners |

`Dockerfile`, `store.ts` and `sessions-aws.ts` are for Week 4. Leave the `check` folders alone. They're how the checks work.
