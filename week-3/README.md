# Week 3: Phoenix on AWS, by hand

Phoenix has 400 learners. In six weeks, it needs to handle 10,000.

This week, you put it on the internet with your own hands, and find out what goes wrong. Then you make it fast, and you design the real one.

Type every command in the top folder.

| Ticket | What you build | About |
| --- | --- | --- |
| [PHX-305](tickets/PHX-305.md) · Write the permissions | Two short rules: what Phoenix can touch, and what the AI can | 20 min |
| [PHX-312](tickets/PHX-312.md) · Build a network by hand | Your own network on AWS, one piece at a time | 30 min, real AWS |
| [PHX-313](tickets/PHX-313.md) · Put Phoenix on a real server | A computer on the internet, with Phoenix on it | 30 min, real AWS |
| [PHX-316](tickets/PHX-316.md) · Make it fast for 10,000 learners | An index, so that nobody waits | 20 min |
| [PHX-320](tickets/PHX-320.md) · Fix the AI's design | A design that survives a building going dark, for less than $400 a month | 30 min |

`npm run ticket 305` starts one, `npm run check 305` checks it, and `npm run stuck 305` gets you help.

## What you'll type

| Type this | What it does |
| --- | --- |
| `npm run prove` | Asks the real AWS what your permissions allow |
| `npm run look` | Looks at what you've built by hand on AWS, and says what's missing |
| `npm run aws:send` | Gets Phoenix's code ready for your server |
| `npm run aws:clean` | Takes away everything that you made by hand |
| `npm run crowd` | Eight o'clock in the evening, with 10,000 learners |
| `npm run design` | Your design, drawn live, with the bill, and a button that turns a building off |
| `npm run aws:leftovers` | Looks for anything from this course that's still in your AWS account |

## Want more?

None of this is needed for next week.

| Extra | What it is | About |
| --- | --- | --- |
| [network](practice/network/README.md) | Repair a network with four mistakes in it | 20 min |
| [places, events, helper](practice/drawings/README.md) | Three drawings, with the pieces in the wrong places | 10 min each |
| [jobs](practice/drawings/README.md) | Which service for which job? | 10 min |
| [plan](practice/plan) | Sixteen choices, and why we made them | 20 min |
| [defend](practice/defend/README.md) | Write your design down, and then somebody changes the plan | 30 min |
| [python-3](practice/python/README.md) | A Lambda function, in Python | 10 min |
| [PHX-320, harder](tickets/PHX-320-harder.md) | Everybody saves at eight o'clock | 45 min |

`npm run practice network` checks one of them. They're small practice versions of AWS. The top of each file in `check` says what the real one does that they don't.
