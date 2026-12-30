terraform {
  required_version = ">=1.17.3"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">=6.75.0"
    }
  }

  backend "s3" {}

}

provider "aws" {
  region = var.aws_region

  # Add a default tag to everything to make it easy to find AssessmentBot LLM Service entities.
  default_tags {
    tags = var.default_tags
  }
}
