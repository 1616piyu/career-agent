from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Application
    app_name: str = "Career Agent"
    app_env: str = "development"
    debug: bool = True

    # Database
    database_url: str

    # Mistral AI
    mistral_api_key: str

    adzuna_app_id: str = ""
    adzuna_app_key: str = ""

    # JWT Authentication
    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=False,
        extra="ignore",
    )


settings = Settings()