resource "aws_app_runner" "llm-service" {
    service_name="assessmentbot-llm-service"
    source_configuration {
        code_repository {
        repository = "https://github.com/h-arnold/AssessmentBot-LLM-Service"
        
            
    }
    


    }
}