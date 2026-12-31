# Your first day at StudyTech AI

> "I read the pull request you opened at Brightway. You changed one line, and you knew who it was for. When can you start?" (Priyanka, CTO)

You've got the job. (It's a simulated company, and everybody in it is made up. The code, the tickets, and the way you'll work are real.)

StudyTech AI makes **Phoenix**, an AI agent that helps people keep studying. From today, Phoenix is yours. What you fix in the next few weeks is what you put live on AWS.

**You're building:** a better hello. And you put your own name on the team page.

**You're done when:** a new learner knows what to do first, and both changes are merged.

## Build it

1. In the top folder:

```
git switch main
git pull
git switch -c first-day
npm run company
```

2. Open http://localhost:4000. This is StudyTech AI's own site, and it's running on your computer. Look at **Team**. The last person's you, and there's nothing there yet.
3. Open `company/team.json` in Cursor. The last person in it is you. Change the words between the quotation marks. Save it, and look at **Team** again. There you are.
4. In the terminal, press Control and C to stop it. Now type `npm start`, and open http://localhost:3000. This is Phoenix. You're not an engineer for a minute. You're Ben, and you've got a biology test on Friday. Choose **Ben**.
5. Don't type anything yet. Look under "Hello, Ben". It says **Ready.** Ready for what? It's the same problem that you fixed at Brightway, and you'll fix this one too.
6. Now tell Phoenix, "I studied photosynthesis for 25 minutes." Look at the panel on the right. It tells you which tool it picked, and which file did the work.
7. That terminal's busy running Phoenix, so open a second one. Type `cd ~/ai-engineer-foundations`, and find that word: `grep -n "Ready" phoenix/public/index.html`
8. Change that one word to one short sentence that tells Ben what to do first. Leave `id="welcome"` as it is. Save it, reload the page, and choose **Ben** again.
9. `npm run check first-day`. When there's only one ⬜ left, it tells you how to send it in. Merge it, type `git switch main` and `git pull`, and that's Week 1 done.

## Why it works

An app is a lot of small files, and each one has a job. You used Phoenix, you asked `grep` where something lives, and you changed it. You'll do that hundreds of times, in code that's far bigger than this.

---

**Stuck for ten minutes?** Type `npm run stuck first-day`, and paste it into a free AI chat. It gets you moving again.
