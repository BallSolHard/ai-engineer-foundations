// Where do study sessions live?
//
// Nobody uses this file yet. In Week 4, two copies of Phoenix run on two different computers,
// and they can't share one file. So you'll switch Phoenix over to this.
//
//   On your laptop:  sessions.ts      one file, called phoenix.db
//   On AWS:          sessions-aws.ts  one DynamoDB table, that every copy can reach

const place = process.env.PHOENIX_TABLE ? await import("./sessions-aws.ts") : await import("./sessions.ts");

export const { listSessions, findSession, saveSession } = place;
