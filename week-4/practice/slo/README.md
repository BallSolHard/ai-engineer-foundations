# Practice · Keep the promise (25 minutes)

> "Is Phoenix reliable? I need a number. Not 'mostly'." (Omar, finance)

We've promised that 99.5% of saves will work. It's the evening of day 10, and nobody knows if we're keeping it. `week-4/practice/slo/saves.csv` has the first ten days: how many people tried to save, every hour, and how many of those worked.

1. Open `week-4/practice/slo/slo.ts`. There are four small functions. Each one's a line or two. Write them one at a time, and run `npm run slo` after each. Watch the report fill up with real numbers.
   - `sli`: how many out of 100 worked?
   - `budget`: how many are allowed to fail?
   - `burnRate`: how fast are we spending it?
   - `shouldWake`: does somebody's phone ring?
2. `npm run practice slo`
3. Now read the report like a manager would, and fill in `week-4/practice/slo/decision.md`. The team wants to release something big tomorrow. Do they?

## Keep this

The report. Then look at when your rule rang the phone on day 4, and answer this:

**The problem was over by nine in the evening. So why did the phone keep ringing until midnight?** What would you add to the rule, so that it stops when the problem does?
