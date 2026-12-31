# The one thing you have to tell this project. Put it in a file called terraform.tfvars.

variable "github_repository" {
  type        = string
  description = "Your repository's full name for AWS. The pipeline prints it for you, in the step called 'My repository's name for AWS'."

  validation {
    condition     = can(regex("^repo:[^*:@/]+@[0-9]+/[^*:@/]+@[0-9]+$", var.github_repository))
    error_message = "It should look like repo:your-name@123/ai-engineer-foundations@456. Two @ signs with numbers after them, nothing after the last number, and no stars. Copy it from the pipeline step called 'My repository's name for AWS'."
  }
}

variable "copies" {
  type        = number
  description = "How many copies of Phoenix to run."
  default     = 2
}
