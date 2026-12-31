# TODO: Add validation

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

# Application configuration

variable "node_env" {
  type = string
}

variable "port" {
  type = number
}

# API authentication

variable "api_key_prefix" {
  type = string
}

variable "assessment_bot_api_keys" {
  type      = string
  sensitive = true
  ephemeral = true
}

# Image uploads

variable "allowed_image_mime_types" {
  type = string
}

# LLM provider API keys

variable "mistral_api_key" {
  type      = string
  sensitive = true
  ephemeral = true
}

variable "gemini_api_key" {
  type      = string
  sensitive = true
  ephemeral = true
}

# LLM model configuration

variable "default_text_table_model" {
  type = string
}

variable "default_image_model" {
  type = string
}

variable "text_reasoning_effort" {
  type = string
}

variable "image_reasoning_effort" {
  type = string
}

# LLM retry configuration

variable "llm_backoff_base_ms" {
  type = number
}

variable "llm_max_retries" {
  type = number
}

# Logging

variable "log_level" {
  type = string
}

variable "log_llm_content" {
  type = bool
}

# Throttler (rate limiting)

variable "throttler_ttl" {
  type = number
}

variable "unauthenticated_throttler_limit" {
  type = number
}

variable "authenticated_throttler_limit" {
  type = number
}
