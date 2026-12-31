# An AWS Lambda function, in Python. It saves study sessions that are waiting in a queue.
# You don't need to run it. Read it, and find the ideas you already know.

import json
import os

import boto3
from botocore.exceptions import ClientError

table = boto3.resource("dynamodb").Table(os.environ["TABLE"])


def handler(event, context):
    for record in event["Records"]:
        session = json.loads(record["body"])
        save(session)


def save(session):
    try:
        table.put_item(Item=session, ConditionExpression="attribute_not_exists(id)")
        print("saved", session["id"])
    except ClientError as error:
        if error.response["Error"]["Code"] != "ConditionalCheckFailedException":
            raise
        print("already saved", session["id"])
