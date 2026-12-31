# Brightway: where's my package?

This is the first codebase that you'll work on. It belongs to Brightway Delivery, and it has its own commands. So go into its folder first: `cd week-1`

It's a small web page where a Brightway customer types their customer number and sees what's happening with their delivery.

## Start it

```
npm start
```

Then open http://localhost:3000 in your browser. Press Control and C to stop it.

There's nothing to install first. You only need Node 22.18 or newer.

## Check it

```
npm run check
```

## What's in here

| File | What it's for |
| --- | --- |
| `public` | The page the customer sees |
| `server.ts` | The backend. It receives requests and sends back answers |
| `rules.ts` | Brightway's rules: which delivery is yours, and what we tell you about it |
| `deliveries.json` | The data |
| `check.ts` | The checks that run when you type `npm run check` |

Try customer numbers 1042, 1043, 1044 and 1045.

## The ticket

It's in [tickets/sorry-we-missed-you.md](tickets/sorry-we-missed-you.md), and it takes about 20 minutes.

Don't type `npm install` here. There's nothing to install.
