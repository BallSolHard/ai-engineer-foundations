# The same code, in Python (10 minutes)

Most AI teams write Python. You'll write TypeScript here, and you'll learn to **read** Python, ten minutes a week. It's easier than it sounds, because you already know what the code does.

You don't need Python on your computer. If you've got it, `python3 week-2/practice/python/streak.py` runs the file.

## Read them side by side (5 minutes)

Open `phoenix/streak.ts`, and then `week-2/practice/python/streak.py` next to it. Find the same function in both. Say what each line does. Skip the two lines with `date` and `timedelta` in them. They only work out a day's date, the way `daysAgo` does.

| What you're looking at | TypeScript | Python |
| --- | --- | --- |
| Start a function | `function countStreak(sessions: Session[])` | `def count_streak(sessions):` |
| Make a value | `let streak = 0;` | `streak = 0` |
| Where a block starts and stops | `{` and `}` | a colon, then the lines that are pushed to the right |
| Go through a list | `for (const session of sessions)` | `for session in sessions:` |
| Is it the same? | `===` | `==` |
| A field | `session.minutes` | `session["minutes"]` |
| A comment | `//` | `#` |

**The one to remember:** in Python, the spaces at the start of a line aren't for looks. They decide which lines belong together.

## Answer five questions (5 minutes)

They're in `week-2/practice/python/my-answers.ts`. Then type `npm run practice python-2`.
