# Repair a network (20 minutes)

> "The database is in the private subnet. It's right there in the name." (Sam, engineer)

In PHX-312, you built a small network by hand. This one's the full size: two zones, six subnets, and a database. `week-3/practice/network/network.json` describes it. Four things in it are wrong, and one of them puts learners' data on the internet.

1. Draw it on paper first. Two Availability Zones, six subnets, and arrows for who talks to whom.
2. Type `npm run practice network`, and fix one problem at a time. Say why it was wrong before you change it.

**It's good if** you can say, for each subnet, which line in its route table makes it public or private. Don't trust the name.
