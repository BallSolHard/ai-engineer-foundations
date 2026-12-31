# PHX-320 · The brief

**From:** Nadia, head of product at StudyTech AI
**What's happening:** Phoenix has 400 learners today, running on one server. A school network in Texas has just signed up 10,000 students. They start in six weeks.

What Nadia told us on the call:

> "They're students, so everyone piles in between five and ten at night. If Phoenix is down at seven o'clock, that's the whole evening gone, and I'll have forty teachers in my inbox by morning."

> "Last month a learner lost a week of work. I never want to make that phone call again."

> "The contract says student data stays in the United States. That one isn't up for discussion."

What Omar in finance told us:

> "I can sign off 400 dollars a month for this. Anything over that, and we need to talk."

What the team looks like: four engineers. All of them know Node and SQL. None of them has run Kubernetes.

## The requirements we agreed

| | Requirement |
| --- | --- |
| R1 | Handles 10,000 learners, with about 4,000 of them studying between 5pm and 10pm |
| R2 | Phoenix stays up if one data center building has a problem |
| R3 | If the database is lost, we lose 5 minutes of work at most, and we're back within an hour |
| R4 | Learners' data never leaves the United States |
| R5 | Nobody on the internet can reach the database |
| R6 | Costs less than $400 a month to run |
| R7 | Four engineers who know Node and SQL can run it |
| R8 | It's live in six weeks |

## How big is it really?

4,000 learners, each making about 60 requests in an evening, is 240,000 requests in five hours. That's about 13 requests a second. Even if one busy minute is five times that, it's under 70 a second.

Keep that number in mind when somebody suggests a design.
