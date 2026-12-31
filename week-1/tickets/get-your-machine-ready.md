# Your first ticket · Get your machine ready

> "Every engineer who joins us does this one first. Go slowly, and do every step. Nothing in here can break your computer." (Priyanka, CTO at StudyTech AI)

**You're building:** a laptop that can run real software.

**You're done when:** `npm run check setup` is all green.

## Part 1: before your first lesson

Follow the guide called **Set Up Your Computer**. It has every step for a Mac, and every step for Windows, and it tells you what you should see after each one. You install five things:

| What | Why you need it |
| --- | --- |
| A terminal | It's where you type commands. A Mac already has one. On Windows, you add Ubuntu |
| Homebrew on a Mac, `apt` on Windows | It installs everything else |
| Git | It keeps the full history of your work |
| Node | It runs the apps that you'll work on |
| Cursor | It's where you read and change code. The free account's all you need |

It ends with the words **YOU'RE READY**.

## Part 2: after the GitHub lesson

You made your own copy of the code in the lesson **Your First Codebase**. Don't make another one. Go into it, and check it:

```
cd ~/ai-engineer-foundations
npm run check setup
```

It tells you the next thing to fix. When it's all green, open the folder in Cursor.

**"No such file or directory"?** Then you haven't got your copy yet:

1. On GitHub, open the Academy's `ai-engineer-foundations`. Press **Use this template**, then **Create a new repository**. Keep the name, and choose **Private**.
2. Bring it to your computer. Put your own GitHub name in the second line:

```
cd ~
git clone https://github.com/YOUR-NAME/ai-engineer-foundations.git
```

3. Now type the first two lines again.

---

**Your computer won't cooperate?** Don't lose an evening to it. Make your copy on GitHub, like the first step above, and then stop. On your copy's page, press **Code**, then **Codespaces**, then **Create codespace**. A few minutes later, you've got a computer in your browser, with everything on it already. A free GitHub account gives you 60 hours of it a month. It's fine for Weeks 1 and 2. You'll want your own computer by Week 3, when you start on AWS.
