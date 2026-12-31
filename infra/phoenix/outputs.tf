# What you need to know once it's built.

output "phoenix_address" {
  description = "Open this in your browser once the pipeline has released Phoenix."
  value       = "http://${aws_lb.phoenix.dns_name}"
}

output "pipeline_role" {
  description = "Give this to GitHub, as a repository variable called AWS_DEPLOY_ROLE."
  value       = aws_iam_role.pipeline.arn
}

output "copies" {
  description = "How many copies the pipeline should run. Give this to GitHub too, as PHOENIX_COPIES."
  value       = var.copies
}
