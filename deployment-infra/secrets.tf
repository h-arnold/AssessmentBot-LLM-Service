# Handles the creation/updating of secrets used by the App Runner instance.
# As creating a secret in secrets manager in AWS costs $0.40USD/month, I've gone for an SSM Parameter instead as I don't need automatic key rotation (I'm storing fixed API keys) and that is free.

# Assessment Bot API Key

resource "aws_ssm_parameter" "assessmentbot_api_keys" {
  name             = "assessmentbot-api-keys"
  type             = "SecureString"
  value_wo         = var.assessment_bot_api_keys # Use this so that the API key is never stored in the state file
  value_wo_version = 1                           # Bump this to rotate the value.
}

resource "aws_ssm_parameter" "mistral_api_key" {
  name             = "mistral-api-key"
  type             = "SecureString"
  value_wo         = var.mistral_api_key # Use this so that the API key is never stored in the state file
  value_wo_version = 1                   # Bump this to rotate the value.
}

resource "aws_ssm_parameter" "gemini_api_key" {
  name             = "gemini-api-key"
  type             = "SecureString"
  value_wo         = var.gemini_api_key # Use this so that the API key is never stored in the state file
  value_wo_version = 1                  # Bump this to rotate the value.
}
