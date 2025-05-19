# app/core/config.py

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Redis config
    REDIS_HOST: str
    REDIS_PORT: int
    REDIS_USERNAME: str
    REDIS_PASSWORD: str

    # Openai config
    OPENAI_API_KEY: str

    # General config
    DEV_MODE: bool = False

    model_config = SettingsConfigDict(env_file=".env")

    # Custom validation to ensure no empty strings
    @field_validator("*", mode="before")
    @classmethod
    def no_empty_strings(cls, value, info):
        if isinstance(value, str) and not value.strip():
            raise ValueError(f"{info.field_name} cannot be empty or whitespace")
        return value


settings = Settings()
