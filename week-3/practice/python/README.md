# A Lambda function, in Python (10 minutes)

Lots of Lambda functions are written in Python, so you'll meet one in your first month. This one's short, and it's got four ideas in it that you know already.

Open `week-3/practice/python/handler.py`, and find:

1. **The queue.** AWS calls `handler` when there are messages waiting. Nobody types a command.
2. **The same message twice.** `attribute_not_exists(id)` means "only save it if there isn't one with this ID yet".
3. **An error that isn't hidden.** `raise` throws the error again, so that Lambda finds out.
4. **A setting that isn't in the code.** `os.environ["TABLE"]` is the table's name.

Two new words: `import` brings in code that somebody else wrote. `boto3` is the name of AWS's own library for Python. You'll see it everywhere.

Two more. **DynamoDB** is one of AWS's databases, and you'll meet it properly in the Databases lesson. Here, `table.put_item` saves one item. And `try` and `except` are Python's `try` and `catch`.

Now answer the five questions in `week-3/practice/python/my-answers.ts`, and type `npm run practice python-3`.
