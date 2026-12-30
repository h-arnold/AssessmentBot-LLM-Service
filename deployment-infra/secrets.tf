# Handles the creation/updating of secrets used by the App Runner instance.

resource "aws_secretsmanager_secret_version" "assessment_bot_api_key" {
  secret_id = aws_secretsmanager_secret.assessmement_bot_api_key.id
  secret_string = vars.
}
