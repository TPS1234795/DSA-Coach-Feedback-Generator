# ==========================================================
# settings.py
#
# Purpose:
# Stores application configuration.
#
# Reads API keys and model settings from the .env file.
# ==========================================================

import os
from dotenv import load_dotenv

# Load .env variables
load_dotenv()


# ==========================================================
# Settings Class
# ==========================================================

class Settings:

    # Groq API key — required, no default (fails loudly if missing
    # rather than silently running with GROQ_API_KEY=None)
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")

    # LLM model name — used as f"groq/{settings.MODEL}" in
    # agents/code_exec_agent.py's CrewAI LLM() call.
    MODEL = os.getenv("MODEL", "openai/gpt-oss-20b")


# Create settings object.
# Imported by agents, e.g.:
#   from config.settings import settings
#   settings.GROQ_API_KEY
settings = Settings()


# ==========================================================
# Fail fast if the API key is missing.
#
# Without this, the app starts fine but every CrewAI call
# fails with a confusing auth error deep in a subprocess.
# ==========================================================

if not settings.GROQ_API_KEY:
    raise RuntimeError(
        "GROQ_API_KEY is not set. Add it to your .env file, e.g.:\n"
        "GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxx"
    )