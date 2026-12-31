# Phoenix itself: somewhere to keep its image, something to run it, and a load balancer in front.

resource "aws_ecr_repository" "phoenix" {
  name                 = "phoenix"
  image_tag_mutability = "IMMUTABLE" # A release can never be quietly swapped for something else.
  force_delete         = true        # So terraform destroy can tidy up. You wouldn't do this for real.
}

resource "aws_cloudwatch_log_group" "phoenix" {
  name              = "/phoenix/app"
  retention_in_days = 7
}

resource "aws_ecs_cluster" "phoenix" {
  name = "phoenix"
}

# The recipe for one copy: which image, how big, and what it's allowed to do.
resource "aws_ecs_task_definition" "phoenix" {
  family                   = "phoenix"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 256 # a quarter of a processor
  memory                   = 512 # half a gigabyte
  execution_role_arn       = aws_iam_role.starter.arn
  task_role_arn            = aws_iam_role.app.arn

  container_definitions = jsonencode([{
    name         = "phoenix"
    image        = "${aws_ecr_repository.phoenix.repository_url}:first"
    essential    = true
    portMappings = [{ containerPort = 3000 }]
    environment = [
      { name = "PHOENIX_TABLE", value = aws_dynamodb_table.sessions.name },
      { name = "RELEASE", value = "first" },
    ]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.phoenix.name
        awslogs-region        = "us-east-1"
        awslogs-stream-prefix = "phoenix"
      }
    }
  }])
}

# Keeps the right number of copies running, and replaces one that stops.
resource "aws_ecs_service" "phoenix" {
  name            = "phoenix"
  cluster         = aws_ecs_cluster.phoenix.id
  task_definition = aws_ecs_task_definition.phoenix.arn
  desired_count   = 0 # There's no image yet. The pipeline builds one, then turns this up to var.copies.
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.public[*].id
    security_groups  = [aws_security_group.app.id]
    assign_public_ip = true
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.phoenix.arn
    container_name   = "phoenix"
    container_port   = 3000
  }

  # If a new release can't get healthy, go back to the last one without being asked.
  # The very first release has nothing to go back to.
  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  # The pipeline changes these two, so Terraform should leave them alone.
  lifecycle {
    ignore_changes = [task_definition, desired_count]
  }

  depends_on = [aws_lb_listener.http]
}

resource "aws_lb" "phoenix" {
  name               = "phoenix"
  load_balancer_type = "application"
  subnets            = aws_subnet.public[*].id
  security_groups    = [aws_security_group.load_balancer.id]
}

resource "aws_lb_target_group" "phoenix" {
  name                 = "phoenix"
  port                 = 3000
  protocol             = "HTTP"
  target_type          = "ip"
  vpc_id               = aws_vpc.phoenix.id
  deregistration_delay = 15

  health_check {
    path                = "/health"
    interval            = 10
    healthy_threshold   = 2
    unhealthy_threshold = 2
  }
}

# This uses plain HTTP, because HTTPS needs a domain name you own. A real Phoenix would never do this.
resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.phoenix.arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.phoenix.arn
  }
}

# Counts saves that failed, from the lines Phoenix writes to its log.
# This alarm is simpler than the one that you write in PHX-421. It goes off at five failed saves in a minute, however many worked.
# It doesn't message anybody either, because you'll destroy all this today. A real one would do both.
resource "aws_cloudwatch_log_metric_filter" "failed_saves" {
  name           = "phoenix-failed-saves"
  log_group_name = aws_cloudwatch_log_group.phoenix.name
  pattern        = "{ $.method = \"POST\" && ($.status >= 500 || $.error = \"*\") }"

  metric_transformation {
    name      = "FailedSaves"
    namespace = "Phoenix"
    value     = "1"
  }
}

resource "aws_cloudwatch_metric_alarm" "failed_saves" {
  alarm_name          = "phoenix-learners-cant-save"
  alarm_description   = "Learners are pressing Save and it isn't working. Open the runbook."
  namespace           = "Phoenix"
  metric_name         = "FailedSaves"
  statistic           = "Sum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 5
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"
}
