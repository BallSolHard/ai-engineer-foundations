// The same three jobs as sessions.ts, but in a DynamoDB table on AWS. (Week 4.)
//
// There's no key in this file. AWS gives Phoenix a role, and the role can only read and save, in this one table.

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { today } from "./days.ts";
import { learners } from "./learners.ts";
import type { Session } from "./sessions.ts";

const table = process.env.PHOENIX_TABLE;
const dynamo = DynamoDBDocumentClient.from(new DynamoDBClient({}));

// The table keeps each learner's sessions together, under their name. That's its key.
const keyFor = (learnerId: number) => learners.find((learner) => learner.id === learnerId)!.name.toLowerCase();

type Item = { learner: string; id: string; topic: string; minutes: number; day: string; saved_at: string };

export async function listSessions(learnerId: number): Promise<Session[]> {
  // DynamoDB gives you up to 1 MB at a time, so keep asking until there's no more.
  // ConsistentRead means that a session you saved a moment ago is always in the list.
  const items: Item[] = [];
  let next: Record<string, unknown> | undefined;
  do {
    const page = await dynamo.send(new QueryCommand({
      TableName: table, ConsistentRead: true, ExclusiveStartKey: next,
      KeyConditionExpression: "learner = :who",
      ExpressionAttributeValues: { ":who": keyFor(learnerId) },
    }));
    items.push(...(page.Items ?? []) as Item[]);
    next = page.LastEvaluatedKey;
  } while (next);
  return items
    .sort((a, b) => b.saved_at.localeCompare(a.saved_at))
    .map(({ id, topic, minutes, day }) => ({ id, learner_id: learnerId, topic, minutes, day }));
}

export async function findSession(id: string, learnerId: number): Promise<Session | undefined> {
  return (await listSessions(learnerId)).find((session) => session.id === id);
}

export async function saveSession(learnerId: number, topic: string, minutes: number, saveId: string) {
  if (!topic || !saveId || !(minutes >= 1 && minutes <= 600)) throw new Error("A session needs a topic, a save ID, and 1 to 600 minutes");
  const item: Item = { learner: keyFor(learnerId), id: saveId, topic, minutes, day: today(), saved_at: new Date().toISOString() };
  try {
    // Only save it if this ID isn't there yet. In sessions.ts, ON CONFLICT DO NOTHING does the same job.
    await dynamo.send(new PutCommand({ TableName: table, Item: item, ConditionExpression: "attribute_not_exists(id)" }));
  } catch (error) {
    if ((error as Error).name !== "ConditionalCheckFailedException") throw error;
    // That ID's been used. If it's the same session, the work's already safe. If it isn't, never say that it's saved.
    const first = await findSession(saveId, learnerId);
    if (first?.topic !== topic || first?.minutes !== minutes) throw new Error("That save ID belongs to a different session");
  }
}
