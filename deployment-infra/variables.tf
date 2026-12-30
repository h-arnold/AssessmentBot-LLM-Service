variable "aws_region" {
  type    = string
  default = "eu-west-2"
}

variable "default_tags" {
  description = "Tags applied to every taggable resource via the AWS provider's default_tags block. Resource-level tags override these on key conflict."
  type        = map(string)
  default = {
    AssessmentBot-LLM-Service = "true"
  }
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
