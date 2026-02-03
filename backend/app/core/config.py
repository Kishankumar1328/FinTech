from typing import List, Union
from pydantic import AnyHttpUrl
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "SME Financial Health Assessment"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = "supersecretkey_change_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # CORS
    BACKEND_CORS_ORIGINS: List[AnyHttpUrl] = [
        "http://localhost:3000",
        "http://localhost:5173", # Vite default
    ]

    # Database
    DATABASE_URL: str = "mysql+aiomysql://root:root@localhost:3306/sme_finance"
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # AI
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "mistral"
    
    # Performance
    CACHE_EXPIRE_SECONDS: int = 3600  # 1 hour
    
    # Payment Gateway (Razorpay)
    RAZORPAY_KEY_ID: str = ""  # Public key - safe to expose to frontend
    RAZORPAY_KEY_SECRET: str = ""  # Secret key - NEVER expose to frontend
    RAZORPAY_WEBHOOK_SECRET: str = ""  # Webhook signature verification
    PAYMENT_CURRENCY: str = "INR"
    PAYMENT_ENVIRONMENT: str = "test"  # test or live
    
    model_config = SettingsConfigDict(
        case_sensitive=True,
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
