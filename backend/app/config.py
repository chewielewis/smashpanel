from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    database_url: str = "postgresql+asyncpg://smash:smash@localhost:5432/smashpanel"
    secret_key: str = "change-me-in-production-use-openssl-rand-hex-32"
    token_expire_days: int = 365
    pairing_code_ttl_minutes: int = 10


settings = Settings()
