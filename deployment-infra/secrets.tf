# Handles the creation/updating of secrets used by the App Runner instance.
# Each secret needs a container resource (aws_secretsmanager_secret) and a secret version (aws_secretsmanager_secret_version) which contains the actual string value of the secret.

# Assessment Bot API Key

resource "aws_secretsmanager_secret" "assessment_bot_api_key" {
  name                    = "assessment-bot-api-key"
  recovery_window_in_days = 0 # Means that the secret gets force-deleted on terraform destroy
}


resource "aws_secretsmanager_secret_version" "assessment_bot_api_key" {
  secret_id     = aws_secretsmanager_secret.assessment_bot_api_key.id
  secret_string = var.assessment_bot_api_key
}

# Mistral API Key

resource "aws_secretsmanager_secret" "mistral_api_key" {
  name                    = "mistral-api-key"
  recovery_window_in_days = 0 # Means that the secret gets force-deleted on terraform destroy
}

resource "aws_secretsmanager_secret_version" "mistral_api_key" {
  secret_id     = aws_secretsmanager_secret.mistral_api_key.id
  secret_string = var.mistral_api_key
}

# Gemini API Key

resource "aws_secretsmanager_secret" "gemini_api_key" {
  name                    = "gemini-api-key"
  recovery_window_in_days = 0 # Means that the secret gets force-deleted on terraform destroy
}

resource "aws_secretsmanager_secret_version" "gemini_api_key" {
  secret_id     = aws_secretsmanager_secret.gemini_api_key.id
  secret_string = var.gemini_api_key
}

output "assessment_bot_api_key_arn" {
  value = aws_secretsmanager_secret.assessment_bot_api_key.arn
}

output "mistral_api_key_arn" {
  value = aws_secretsmanager_secret.mistral_api_key.arn
}

output "gemini_api_key_arn" {
  value = aws_secretsmanager_secret.gemini_api_key.arn
}
