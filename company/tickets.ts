// Every ticket on the board, and who asked for it.
// Each one is one thing to build, in 30 minutes at the most.

export type Ticket = { id: string; week: number; title: string; from: string; says: string; branches?: string[] };

export const tickets: Ticket[] = [
  { id: "PHX-101", week: 2, title: "Fix the streak", from: "Amara, learner", says: "I've studied three days in a row, and Phoenix says 0. I nearly gave up." },
  { id: "PHX-118", week: 2, title: "Put their week on the page", from: "Ben, learner", says: "I end up adding it up on paper." },
  { id: "PHX-119", week: 2, title: "Teach Phoenix a new trick", from: "Ben, learner", says: "I asked it how long I've studied, and it said nobody's told it how." },
  { id: "PHX-207", week: 2, title: "Lock the door", from: "Ben, learner", says: "I got a study session that isn't mine." },
  { id: "PHX-214", week: 2, title: "Stop losing people's work", from: "Farah, learner", says: "It said Saved. This morning, it isn't there." },
  { id: "PHX-215", week: 2, title: "Write the test that catches it", from: "Priyanka, CTO", says: "How do we know that it can't come back?" },

  { id: "PHX-305", week: 3, title: "Write the permissions", from: "Kwame, engineer", says: "An AI wrote them, and it works, so I'm not touching it." },
  { id: "PHX-312", week: 3, title: "Build a network by hand", from: "Nadia, product", says: "A teacher wants to try it. I need an address that I can send her." },
  { id: "PHX-313", week: 3, title: "Put Phoenix on a real server", from: "Nadia, product", says: "Is it on the internet yet? She's asking." },
  { id: "PHX-316", week: 3, title: "Make it fast for 10,000 learners", from: "Kwame, engineer", says: "I waited twelve seconds for my own name." },
  { id: "PHX-320", week: 3, title: "Fix the AI's design", from: "Nadia, product", says: "It sounds great. Is it?" },

  { id: "PHX-401", week: 4, title: "Build a bucket with code", from: "Priyanka, CTO", says: "If your laptop died tonight, could I build it again tomorrow?" },
  { id: "PHX-409", week: 4, title: "Make the pipeline say no", from: "Mei, engineer", says: "We've got a pipeline, so we're fine." },
  { id: "PHX-417", week: 4, title: "Take Phoenix live", from: "Nadia, product", says: "I want to be able to lose one, and have nobody notice." },
  { id: "PHX-420", week: 4, title: "Get learners saving again", from: "Lena, support", says: "Nine now. One of them is a teacher." },
  { id: "PHX-421", week: 4, title: "Build the alarm that should've rung", from: "Priyanka, CTO", says: "Why did support know before we did?" },
  { id: "PHX-430", week: 4, title: "Build what a learner asked for", from: "Nadia, product", says: "I've got five messages, and time for one. You choose." },
  { id: "PHX-431", week: 4, title: "Put your own feature live", from: "Nadia, product", says: "Show me it on your phone." },

];
