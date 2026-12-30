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
