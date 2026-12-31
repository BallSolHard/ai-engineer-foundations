# PHX-320, the harder version · Everybody saves at eight o'clock

**This is for you if** you already design systems for a living, or you want more. Do PHX-320 first. You won't need most of the help in it, so use the time you save on this.

> "The big one signed. 200,000 learners. Their evening classes all finish at eight, so all the evening learners will press Save in the same minute. And can we show them an explanation of what they studied, right after they save?" (Nadia)

**What we know**

- 40 in every 100 learners study in the evening, between 5pm and 10pm. Each one makes about 60 requests.
- At 8pm, every one of those evening learners presses Save once. Nobody else is online. It all happens inside one minute.
- Every save asks the model for one explanation. The model takes 2 seconds.
- We tested one copy of Phoenix. It can handle 150 saves a second. (That number's made up. At work, you'd measure it.)
- Phoenix runs in two zones. If one zone goes down at 8pm, the other one has to manage alone.

## 1. The four numbers

Work them out on paper, and write them in `week-3/design/harder.json`. Type `npm run check 320-harder`.

1. How many requests a second, on average, across the evening?
2. How many saves a second, at 8pm?
3. How many explanations are being written at the same moment, at 8pm, if every one starts right away?
4. How many copies of Phoenix do you need, altogether? Only count the saves.

Look at the first two next to each other. Which one would you have designed for, if nobody had told you about eight o'clock?

## 2. Change your design

Draw it again, on paper or in any drawing tool. Then answer the questions in `week-3/design/harder.md`.

There's one rule: **saving never waits for the model.**

## 3. Defend it

Find a friend who's an engineer, or open a free AI chat. Give them Nadia's words, your drawing and your answers. Ask them to be a tough interviewer: they push back three times, and they change one fact.

Write down the question that hurt most, and what you'd say to it now.

**It's good if** you can say what a learner sees at 8:00 and five seconds, in every one of these: a normal evening, one zone down, and the model down.
