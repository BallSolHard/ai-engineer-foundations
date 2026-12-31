# Week 4: live

This week, **your** Phoenix goes live on AWS. Then it breaks, and you're the one who gets the call. Then you build something that a learner asked for, and put that live too.

Type every command in the top folder.

| Ticket | What you build | About |
| --- | --- | --- |
| [PHX-401](tickets/PHX-401.md) · Build a bucket with code | A bucket on AWS, from a file that you wrote | 25 min, real AWS |
| [PHX-409](tickets/PHX-409.md) · Make the pipeline say no | A pipeline that stops a bad change | 30 min |
| [PHX-417](tickets/PHX-417.md) · Take Phoenix live | Phoenix on the internet, as two copies that back each other up | 30 min, real AWS |
| [PHX-420](tickets/PHX-420.md) · Get learners saving again | A way back, on a very bad evening | 25 min |
| [PHX-421](tickets/PHX-421.md) · Build the alarm that should've rung | The alarm that should've rung | 15 min |
| [PHX-430](tickets/PHX-430.md) · Build what a learner asked for | A new tool that a learner really asked for | 30 min |
| [PHX-431](tickets/PHX-431.md) · Put your own feature live | Your own feature, on your own phone | 25 min, real AWS |

`npm run ticket 401` starts one, `npm run check 401` checks it, and `npm run stuck 401` gets you help.

## What you'll type

| Type this | What it does |
| --- | --- |
| `npm run aws:up` | Puts Phoenix live. Terraform builds the pieces, and your pipeline releases it. About ten minutes |
| `npm run aws:stop-copy` | Stops one of the two live copies |
| `npm run aws:down` | Takes it all away again, and then looks to see that nothing's left |
| `npm run incident` | The bad evening, on your laptop |
| `npm run release 1` | Changes the release that the bad evening's running |
| `npm run restore` | Shows what would come back from the backup. Add `-- --yes` to do it |
| `npm run alarm` | Plays the evening back, with your alarm watching |

Only run one of `npm start`, `npm run cluster` and `npm run incident` at a time.

**While Phoenix is live, it costs about 7 cents an hour.** So finish every AWS day with `npm run aws:down`. Lost track? `npm run aws:leftovers` looks for you.

## Want more?

None of this is needed for next week.

| Extra | What it is | About |
| --- | --- | --- |
| [plans](practice/plans/README.md) | Three Terraform plans. Would you press yes? | 15 min |
| [pull the plug](practice/pull-the-plug.md) | Two copies on your laptop. Stop one, and watch | 10 min |
| [clinic](practice/clinic/README.md) | Eight sick systems, one minute each | 20 min |
| [load](practice/load/README.md) | Run it till it breaks | 25 min |
| [slo](practice/slo/README.md) | Did we keep our promise this month? | 25 min |
| [python-4](practice/python/README.md) | A script for a bad evening, in Python | 10 min |
| [postmortem](incident/postmortem.md) | Write up the bad evening, the way a real team does | 20 min |

`npm run practice plans` checks one of them.

**Two things to know before you go live.** There's still no real login, so anybody with the address can be any learner. Only type made-up study sessions. And AWS's computers keep time in UTC. So when somebody in Los Angeles studies at seven in the evening, Phoenix writes down tomorrow's date. What would that do to Amara's streak?
