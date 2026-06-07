import os

from dotenv import load_dotenv


load_dotenv()


class Settings:

    APP_NAME = os.getenv("APP_NAME")

    MODEL_NAME = os.getenv("MODEL_NAME")

    TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")

    LLM_PROVIDER = os.getenv("LLM_PROVIDER", "ollama")

    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

settings = Settings()