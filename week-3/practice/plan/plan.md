# Phoenix on AWS: what we're building, and why

This is the page the whole week builds. The team's made these choices already, and **in Week 4 you'll build exactly this**. Your job is to know why each one's there.

After each video, come here. Find its heading, and write one sentence where it says TODO. It takes a minute. If you don't agree with a choice, say so. That's a better answer than a polite one.

By the end of the week, you can point at any box in the drawing, and say why it's there. That's what they ask you to do in an interview.

Type `npm run check 320 plan` to see which one's next.

## 1. The numbers

*After: Start With The Requirements*

**We chose:** 10,000 learners. About 13 requests a second in the evening, and under 70 in the busiest minute.

**Why:** TODO: somebody says we need 50 servers for that. What do these numbers tell them?

## 2. The shape

*After: Four Ways To Shape A System*

**We chose:** One program, with three layers: the page, our code, and the database. Not twelve small services.

**Why:** TODO: why's that right for four engineers and six weeks?

## 3. The place

*After: What The Cloud Is, And How AWS Is Laid Out*

**We chose:** One Region, N. Virginia. Two Availability Zones inside it.

**Why:** TODO: why two zones, and why not two Regions?

## 4. What runs our code

*After: Three Ways To Run Your Code*

**We chose:** Containers, on Fargate. Not our own servers.

**Why:** TODO: what don't we have to look after anymore?

## 5. How many copies

*After: Scalability, High Availability And Fault Tolerance*

**We chose:** Two copies of Phoenix, one in each zone.

**Why:** TODO: one copy could do all the work. So what's the second one for?

## 6. The front door

*After: Load Balancers And Auto Scaling*

**We chose:** One load balancer. Every ten seconds, it asks each copy, "Are you there?"

**Why:** TODO: what happens to a copy that stops answering?

## 7. What Phoenix is allowed to do

*After: Roles For Apps And Agents*

**We chose:** A role, and no key. Phoenix can read sessions and save sessions, in one table. It can't delete one.

**Why:** TODO: somebody breaks into Phoenix. Why is it a bad day, and not the end of the company?

## 8. Our own network

*After: What Makes A Subnet Public*

**We chose:** One VPC, 10.0.0.0/16. The load balancer goes in public subnets, and Phoenix goes in private ones.

**Why:** TODO: what makes a subnet public? (It isn't the name.)

## 9. The guard

*After: Security Groups, Network ACLs And Keeping The Database Private*

**We chose:** Phoenix only answers on port 3000, and only when the load balancer asks.

**Why:** TODO: who does that rule keep out?

## 10. Learners' notes

*After: Storing Files: S3, EBS And EFS*

**We chose:** Files go in S3. Not on the disk of the computer that Phoenix runs on.

**Why:** TODO: a copy of Phoenix stops, and a new one starts. What would've happened to a file on its disk?

## 11. Learners' sessions

*After: Databases: RDS, Aurora And DynamoDB*

**We chose:** One DynamoDB table. Phoenix only ever asks it one thing: "Give me this learner's sessions."

**Why:** TODO: why's that a good fit? And what would be hard to ask it?

## 12. A cache

*After: Caches And CDNs*

**We chose:** None, for now.

**Why:** TODO: what would you have to see, before you'd add one?

## 13. The backup

*After: Backups: Planning To Lose Something*

**We chose:** A rolling backup. We can go back to any second in the last 35 days.

**Why:** TODO: which requirement in the brief is this for? And why isn't the second copy of Phoenix a backup?

## 14. A queue

*After: The Patterns Engineers Reuse*

**We chose:** None, for now. Saving a session is quick, so it can happen right away.

**Why:** TODO: Phoenix will email every parent on Sundays. Would you put a queue in front of that? Why?

## 15. The agent

*After: Agents On AWS*

**We chose:** It runs inside Phoenix, so it has the same small role. It picks a tool, and our code does the work.

**Why:** TODO: it can never delete a learner's work. What stops it? (It isn't its instructions.)

## 16. What we've decided to live with

*After: Design A System That Survives*

**We chose:** If all of N. Virginia goes down, Phoenix goes down too.

**Why:** TODO: is that all right for this brief? What would you tell Nadia?
