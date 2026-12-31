# Who's allowed to do what. Three roles, and each one can only do its own job.

data "aws_caller_identity" "me" {}

data "aws_iam_policy_document" "ecs_can_use_this" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ecs-tasks.amazonaws.com"]
    }
  }
}

# Role 1: starts a copy. It fetches the image and opens the log.
resource "aws_iam_role" "starter" {
  name               = "phoenix-starter"
  assume_role_policy = data.aws_iam_policy_document.ecs_can_use_this.json
}

resource "aws_iam_role_policy_attachment" "starter" {
  role       = aws_iam_role.starter.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

# Role 2: Phoenix itself. It reads and saves sessions in one table. It can't delete one.
resource "aws_iam_role" "app" {
  name               = "phoenix-app"
  assume_role_policy = data.aws_iam_policy_document.ecs_can_use_this.json
}

resource "aws_iam_role_policy" "app" {
  name = "read-and-save-sessions"
  role = aws_iam_role.app.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["dynamodb:Query", "dynamodb:PutItem"]
      Resource = aws_dynamodb_table.sessions.arn
    }]
  })
}

# Role 3: the pipeline. GitHub proves which repository it's running for, and AWS lends it this role for an hour.
# There are no keys to store, and none to leak.
resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

resource "aws_iam_role" "pipeline" {
  name = "phoenix-pipeline"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRoleWithWebIdentity"
      Principal = { Federated = aws_iam_openid_connect_provider.github.arn }
      Condition = {
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
          # Only your repository, and only its main branch.
          "token.actions.githubusercontent.com:sub" = "${var.github_repository}:ref:refs/heads/main"
        }
      }
    }]
  })
}

resource "aws_iam_role_policy" "pipeline" {
  name = "release-phoenix"
  role = aws_iam_role.pipeline.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid      = "SignInToTheImageStore"
        Effect   = "Allow"
        Action   = "ecr:GetAuthorizationToken"
        Resource = "*" # AWS doesn't let you narrow this one down.
      },
      {
        Sid      = "PushPhoenixImages"
        Effect   = "Allow"
        Action   = ["ecr:BatchCheckLayerAvailability", "ecr:InitiateLayerUpload", "ecr:UploadLayerPart", "ecr:CompleteLayerUpload", "ecr:PutImage", "ecr:BatchGetImage"]
        Resource = aws_ecr_repository.phoenix.arn
      },
      {
        Sid      = "WriteTheNewRecipe"
        Effect   = "Allow"
        Action   = ["ecs:RegisterTaskDefinition", "ecs:DescribeTaskDefinition"]
        Resource = "*" # Or this one.
      },
      {
        Sid      = "ReleaseIt"
        Effect   = "Allow"
        Action   = ["ecs:UpdateService", "ecs:DescribeServices"]
        Resource = "arn:aws:ecs:us-east-1:${data.aws_caller_identity.me.account_id}:service/phoenix/phoenix"
      },
      {
        # Handing a role to something else is a power of its own. Without this limit,
        # the pipeline could start a copy that has any role in your account, including yours.
        Sid       = "HandOverOnlyPhoenixsRoles"
        Effect    = "Allow"
        Action    = "iam:PassRole"
        Resource  = [aws_iam_role.starter.arn, aws_iam_role.app.arn]
        Condition = { StringEquals = { "iam:PassedToService" = "ecs-tasks.amazonaws.com" } }
      },
    ]
  })
}
