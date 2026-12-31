# A script for a bad evening, in Python (10 minutes)

In PHX-420, you search the logs by hand with `grep`. Andre's done that so many times that he wrote a script for it. Teams have a folder full of these.

Open `week-4/practice/python/failed_saves.py`, and read it from top to bottom. It opens the log file, and it goes through it one line at a time.

Three things you haven't seen before:

| Python | What it means |
| --- | --- |
| `failed = {}` | An empty dictionary. It keeps a value next to a name, like `{"2": 14}` |
| `failed.get(release, 0)` | Look up this release. If it isn't there yet, use 0 |
| `continue` | Forget the rest of this line, and go on to the next one |

If you've got Python, and you've run the incident, you can try it: `python3 week-4/practice/python/failed_saves.py week-4/incident/world/logs.jsonl`

Now answer the five questions in `week-4/practice/python/my-answers.ts`, and type `npm run practice python-4`.
