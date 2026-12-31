# Which tools this project needs, and which cloud it talks to.

terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  # For a team, state goes in a shared bucket instead, with a lock so two people can't change things at once:
  #
  # backend "s3" {
  #   bucket       = "studytech-terraform-state"
  #   key          = "phoenix/terraform.tfstate"
  #   region       = "us-east-1"
  #   use_lockfile = true
  # }
}

provider "aws" {
  region = "us-east-1"

  # Every single thing this project makes gets this label, so you can always find it again.
  default_tags {
    tags = { project = "phoenix" }
  }
}
