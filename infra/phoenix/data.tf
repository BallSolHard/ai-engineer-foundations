# Learners' sessions. DynamoDB encrypts them, and copies them across several data centers, by itself.

resource "aws_dynamodb_table" "sessions" {
  name         = "phoenix-sessions"
  billing_mode = "PAY_PER_REQUEST" # You pay for each request, and a little for what's stored.
  hash_key     = "learner"
  range_key    = "id"

  attribute {
    name = "learner"
    type = "S"
  }

  attribute {
    name = "id"
    type = "S"
  }

  # Keeps a rolling backup, so you can get the data back as it was at any second in the last 35 days,
  # up to about five minutes ago. It comes back as a new table, and then you point Phoenix at it.
  point_in_time_recovery {
    enabled = true
  }
}
