# Your second ticket · Sorry we missed you

> "People read that message, they don't know what to do next, and they call us." (Jordan, support at Brightway)

**You're building:** a message that tells a customer what to do next.

**You're done when:** customer 1044 knows how to get her package, and the check's all green.

## Build it

1. Make a branch, and go into Brightway's folder:

```
git switch -c missed-delivery-message
cd week-1
```

2. Type `npm start`, and open http://localhost:3000. Look up customer **1044**. What would you do, if that was your package?
3. Press Control and C to stop it. Now find the line: `grep -n "missed you" rules.ts`
4. Open `rules.ts` in Cursor. Change only the words between the quotation marks. There's no online booking yet, so she needs to **reply to her delivery text to pick a new day**. Save it.
5. Type `npm run check`. You want every line green.
6. Type `git diff`. One line out, and one line in.
7. Send it in:

```
git commit -am "Tell customers what to do after a missed delivery"
git push -u origin missed-delivery-message
```

8. On your copy on GitHub, press **Compare & pull request**. Write two sentences: what was wrong, and how you know it's fixed. Then create it, read your own change once more, and merge it.
9. Back in the terminal, bring your change home:

```
cd ..
git switch main
git pull
```

## Why it works

You changed one line, and every customer who's missed a delivery sees it. You didn't have to understand the whole app. You had to find the one place that decides. That's most of the job.

---

**In a mess?** `git restore .` takes you back to the start. You can't break anything for good. **Stuck for ten minutes?** In the top folder, type `npm run stuck brightway`, and paste it into a free AI chat.

**Next:** Priyanka, the CTO of a company called StudyTech AI, has read your pull request. She'd like you to start. Open `week-1/tickets/first-day.md`.
