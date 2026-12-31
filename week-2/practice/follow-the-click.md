# Follow the click (15 minutes)

**Why:** before you change an app, see how a request travels through it.

1. In the top folder, type `npm start`.
2. Open http://localhost:3000. Open the developer tools (right-click, **Inspect**) and click **Network**. That tab lists every message between your browser and the app.
3. Log a session: any topic, 25 minutes. Press **Save**.
4. Click the `sessions` line that says `POST` in the Network tab.

**Write down five things:**

1. What did the browser send? (Look under **Payload**.)
2. What status code came back, and what did the answer say?
3. What did the terminal print? (It's one line of log. Find the same status code in it.)
4. Which line in `phoenix/server.ts` handled it?
5. Which function did that line call, and which file is it in?

**It's good if** someone who has never seen Phoenix could follow your five lines from the button to the database.

**Then do it once more, with the agent.** Tell Phoenix, "I studied atoms for 25 minutes." Find the `agent` line in the Network tab. This time there's one request, and the agent decides what to do with it. Which tool did it pick? Which file did the work? Both roads end at the same function.
