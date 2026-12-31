# Practice · The clinic (20 minutes)

Eight patients. Four are Linux servers, and four are Kubernetes pods. Somebody's already typed the commands for you, and saved what came back. You don't need a server, or a cluster.

> "They all say Phoenix. Some of them are on fire, and one of them's fine. Which is which?" (Lena, support)

## How it works

1. Open `week-4/practice/clinic/server-a.txt`. Give yourself **one minute** for each patient. Ask the questions in order: processor, memory, disk, network.
2. In `week-4/practice/clinic/answers.json`, write three things: what's wrong, the line that proves it, and what you'd do next.
3. `npm run practice clinic`

**For the servers,** `whatsWrong` is one of these: `processor`, `memory`, `disk`, `network`, or `nothing`.

**For the pods,** it's one of these:

| Write this | It means |
| --- | --- |
| `no room` | Nobody's got enough space for what it's asking for |
| `missing setting` | It starts, it looks for something, and it dies |
| `memory limit` | It went over the most that it's allowed |
| `wrong check` | The app's fine. The question it's being asked isn't |

For `theLineThatProvesIt`, copy the exact line out of the file. The symptom isn't proof. "It's slow" isn't a line.

For `whatIdDoNext`, one sentence. **"Restart it" isn't an answer, unless you can say what it would fix.**

## Keep this

Answer this one out loud: **one of the eight looked terrible for a second, and was fine. Which number nearly fooled you?**
