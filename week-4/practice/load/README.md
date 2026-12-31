# Practice · Run it till it breaks (25 minutes)

> "We're emailing every parent on Sunday at seven. It's the same email, at the same minute. Will Phoenix hold?" (Nadia)

You could say "I think so." Or you could find out.

The email has a link to the weekly report. Making one report takes about a tenth of a second, and one copy of Phoenix can only make 4 at a time. Everybody else waits.

## 1. Guess first (2 minutes)

Before you run anything, do the sum. One report takes a tenth of a second, and Phoenix makes 4 at a time. **How many can it make in a second?** Write it in `week-4/practice/load/answers.json`.

## 2. Break it (6 minutes)

`npm run load`

It sends real requests to your own laptop. It starts with 10 pretend parents a second, and it goes up to 60. It takes about a minute. While it runs, write down what you think the last line will say.

Now look at two things:

- **From 30 to 40.** What happened to the wait?
- **At 60.** Phoenix worked as hard as it could, for ten seconds. How many parents got a report? So who were all the others for?

Write one sentence for each in `answers.json`.

## 3. Say no, quickly (10 minutes)

Open `week-4/practice/load/limit.ts`. Phoenix asks it one question, every time that somebody arrives: can they come in?

Today, the answer's always yes. Change it, so that the line can only get so long. You choose the number. A good way to choose: **how long would you make somebody wait?** With 4 being made at a time, the line moves about 40 people a second.

Run `npm run load` again. Put the two last lines next to each other. That's a picture that anybody can understand.

## 4. Do the sum for Sunday (5 minutes)

In the busiest minute, 120 parents a second will arrive.

1. Fill a copy to 60 percent, and no more. How many a second is that?
2. How many copies do we need?
3. We've got three zones. If one goes dark at 7:01pm, we still need that many. So how many go in each zone?

`npm run practice load`

## Keep this

The two tables, next to each other. Then answer these:

- Your limit turns real parents away. **How would you explain that to Nadia,** in two sentences, with no technical words?
- You've said how many copies we need. **What else would you test, before you believe that number?** Think about what every copy shares.
