# Practice · Pull the plug (10 minutes)

You've heard me say "high availability" a lot. Last week, you deleted your only server, and Phoenix died with it. Now watch what happens when there are two. It's on your own laptop, it's free, and it's your own Phoenix.

1. In one terminal, type `npm run cluster`. Two copies of Phoenix start behind a load balancer.
2. Open http://localhost:3000 and refresh a few times. The page tells you which copy answered.
3. In a second terminal, type `npm run stop-copy 1`. Go straight back to the page and keep refreshing.
4. Watch the first terminal. Who noticed, how long did it take, and what happened next?
5. Type `npm run status`. How many requests got no answer?

**Write down:**

- How many seconds passed before the bad copy stopped getting traffic? A few requests failed in that time. Why?
- What would've happened with only one copy?
