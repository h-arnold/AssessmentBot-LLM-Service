terraform {
  required_version = ">=1.17.3"

  required_providers {
    aws = {
      source  = "hasicorp/aws"
      version = ">=6.75.0"
    }
  }

  backend "s3" {}

}

provider "aws" {
  region = var.aws_region
}
