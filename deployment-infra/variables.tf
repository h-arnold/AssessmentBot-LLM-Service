variable "aws_region" {
  type    = string
  default = "eu-west-2"
}

variable "aws_account_id" {
  type      = string
  sensitive = true
}


