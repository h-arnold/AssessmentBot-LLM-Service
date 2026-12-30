# Contains all the IAM configs required

# Creates a limited App Runner IAM role used only when the LLM Service is running
# Only needs read only access to secrets to get the:
# - Assessment Bot API Key(s)
# - Mistral API Key
# - Gemini API Key

module "app_runner_iam_role" {
  source  = "terraform-aws-modules/iam/aws//modules/iam-role"
  version = ">=6.12.0"

  name = "assessmentbot-app_runner_iam_role"

  trust_policy_permissions = {
    TrustRoleAndServiceToAssume = {
      actions = ["sts:AssumeRole"]
      principals = [{
        type        = "Service"
        identifiers = ["tasks.apprunner.amazonaws.com"]
      }]
    }

  }
  policies = {
    secrets = "arn:aws:iam::aws:policy/AWSSecretsManagerClientReadOnlyAccess"
  }

  tags = {
    AssessmentBot-LLM-Service = ""
  }
}

# IAM role to create/update secrets in secrets manager. Used to store the various API keys the App Runner instance will need.

module "aws_secrets_manager" {
  source  = "terraform-aws-modules/iam/aws//modules/iam-role"
  version = ">=6.12.0"

  name = "assessmentbot-secrets-manager"

  trust_policy_permissions = {
    TrustRoleAndServiceToAssume = {
      actions = ["sts:AssumeRole"]
      principals = [{
        type        = "AWS"
        identifiers = ["arn:aws:iam::${var.aws_account_id}:root"]
      }]
    }

  }
  policies = {
    secrets = "arn:aws:iam::aws:policy/SecretsManagerReadWrite"
  }

  tags = {
    AssessmentBot-LLM-Service = ""
  }
}
