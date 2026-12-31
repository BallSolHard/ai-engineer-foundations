# Put the pieces where they belong

> "I asked for three drawings, and I got three drawings. Can somebody check them before we build anything?" (Omar, on a Monday)

Three drawings of Phoenix are in `week-3/practice/drawings`. Each one looks fine for about ten seconds. Your job is to find out what's wrong, and move the pieces. Do each one after its lesson.

Type `npm run draw`, and open the address that it gives you. When you save a file, the drawing changes by itself.

Every piece says what it **is**, and what it's **in**. There are five places:

| Place | What it means |
| --- | --- |
| `edge` | Worldwide, close to the customer |
| `region` | In the Region, outside our network. It has no subnet and no zone |
| `public` | Our network, in the public subnets |
| `app` | Our network, in the private subnets for our own code |
| `data` | Our network, in the private subnets for data |

Pieces inside our network also have **zones**: `["a"]`, or `["a", "b"]`.

**Before you change anything,** look at each drawing for two minutes and write down what you think is wrong. Then see how many you found.

## The three drawings

1. **`1-where-things-live.json`** (10 minutes, after What Goes Where): type `npm run practice places`. Every piece is in here. Some of them are in the wrong place.
2. **`2-a-quiz-is-marked.json`** (12 minutes, after The Patterns Engineers Reuse): type `npm run practice events`. One learner finishes a quiz. (We left the front door out of this one, to keep the picture small.) Only one of the three teams hears about it, and it's a different one each time. Then there's the video. You'll need to add some pieces of your own.
3. **`3-the-study-helper.json`** (8 minutes, after Agents On AWS): type `npm run practice helper`. This is the AI one. Look at who the learner is talking to, and at what the model can reach.

An arrow is one step, and they happen in the order you write them.

## Which service for which job? (12 minutes, after the lesson with the same name)

Open `week-3/practice/drawings/jobs.json`. There are eight jobs. For each one, write your `pick`, and a short sentence after `because`. Type `npm run practice jobs`.

Most of these have more than one good answer. The check only stops an answer that can't do the job. Use these names:

- **To run code:** Lambda, Fargate, EC2
- **To pass a message on:** SQS, SQS FIFO, SNS, EventBridge
- **To keep and ask:** RDS, Aurora, DynamoDB, ElastiCache, Athena, Redshift
- **To store files:** S3 Standard, S3 Glacier Instant Retrieval, S3 Glacier Deep Archive, EBS

Then choose one of the eight. Write it in `week-3/practice/drawings/say-it.md`, in four short sentences, and say it to your phone without reading.
