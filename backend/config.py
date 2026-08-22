from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    jaeger_endpoint: str = "http://localhost:4317"
    database_url: str
    redis_url: str
    groq_api_key: str
    safety_agent_secret: str
    log_level: str = "INFO"
    environment: str = "development"
    prometheus_url: str = "http://localhost:9090"
    demo_app_url: str = "http://localhost:8080"
    monitor_poll_interval_seconds: int = 15
    monitor_error_rate_threshold: float = 5.0

    class Config:
        env_file = "../.env"

settings = Settings()