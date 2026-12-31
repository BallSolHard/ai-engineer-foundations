// Write your answer between the quotation marks. Then type: npm run practice python-3

// 1. Where does the function find the messages from the queue?
//    a: in event     b: in context     c: in table
export const theMessages = "";

// 2. The queue delivers the same session twice. What happens the second time?
//    a: it's saved again, so the learner sees it twice
//    b: DynamoDB refuses it, and the function carries on
//    c: the function crashes, and the message comes back forever
export const theSecondTime = "";

// 3. The database is down, so put_item fails. Why does the code say raise, and not just carry on?
//    a: so that Lambda knows it failed, and the message goes back in the queue
//    b: because Python makes you
//    c: so that the learner sees the error
export const whyRaise = "";

// 4. Why isn't the table's name written in the code?
//    a: it's a secret
//    b: Python can't use names with a dash in them
//    c: so that the same code works in the test account and in the live one
export const whyNotInTheCode = "";

// 5. What's the one DynamoDB action that this function's role needs? It starts with "dynamodb:"
export const theAction = "";
