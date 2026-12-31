# PHX-214, the harder version · The answer got lost

**This is for you if** you already write code for a living, or you want more. Do PHX-214 first, from Farah's words. You won't need most of the help in it, so use the time you save on this.

> "I was on the train. I pressed Save, and nothing happened. I'd carried on studying, so I changed 20 minutes to 45, and I pressed it again. It said Saved. This morning, it says 20." (Diego)

## 1. Work out what happened

Don't open the code yet. Write down what Diego's phone saw, and what the server did, for each press. Why did both of them think that everything was fine?

## 2. Fix it

Make a branch: `git switch -c phx-214-lost-answer`. Type `npm run check 214-harder` until it's green.

- The same save, sent twice at the same moment, is saved once.
- The same save ID with different details gets a 409. The first save isn't touched.
- A save ID that belongs to another learner gets a 409 too, and the answer gives nothing away.
- A save with no ID gets a 400.

Then do the page, and check it by hand. Stop Phoenix, and press Save. The page has to say that it doesn't know, and what they typed has to stay in the box. Start Phoenix again, and press Save.

That's the easy one, because nothing had been saved. In Diego's case, the save worked, and only the answer got lost. You can't do that one by hand. So write a test for it: save something, then send the same ID again with different minutes.

What does the page do when it gets a 409? There's more than one good answer. Choose one.

## 3. Defend it

1. Why send a 409, and not quietly keep the newer version?
2. Two requests arrive at exactly the same moment. Which line of yours stops them both from being saved? What if there were ten copies of Phoenix?
3. How long would you keep the save IDs? What goes wrong if you delete them too early?

**It's good if** Diego would understand every message on the page, and another engineer could break your code by changing one line, and see a test go red.
