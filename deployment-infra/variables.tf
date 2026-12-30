variable "aws_region" {
  type    = string
  default = "eu-west-2"
}

variable "aws_account_id" {
  type      = string
  sensitive = true
}

variable "assessment_bot_api_key" {
  type      = string
  sensitive = true
}

variable "mistral_api_key" {
  type      = string
  sensitive = true
}

variable "gemini_api_key" {
  type      = string
  sensitive = true
}
