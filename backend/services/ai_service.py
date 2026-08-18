# ==========================================================
# ai_service.py
#
# Purpose:
# This file is responsible for communicating with the Groq AI API.
# It sends the prompt to the LLM and returns the generated response.
# ==========================================================


# Import the OpenAI class.
# Groq provides an OpenAI-compatible API,
# so we use the same Python SDK.
from openai import OpenAI


# Import the API key and model name from settings.py.
# Never hardcode secrets inside your code.
from config.settings import GROQ_API_KEY, MODEL


# ----------------------------------------------------------
# Create a Groq client.
#
# api_key  -> Your secret API key from the .env file.
# base_url -> Groq's OpenAI-compatible endpoint.
# ----------------------------------------------------------
client = OpenAI(

    api_key=GROQ_API_KEY,

    base_url="https://api.groq.com/openai/v1"

)


# ----------------------------------------------------------
# Function Name:
# get_ai_feedback()
#
# Purpose:
# Accepts a prompt from the service layer,
# sends it to Groq,
# and returns the AI-generated response.
# ----------------------------------------------------------
def get_ai_feedback(prompt: str):

    # ----------------------------------------------
    # Send the prompt to the AI model.
    # ----------------------------------------------
    response = client.chat.completions.create(

        # AI model to use.
        model=MODEL,

        # Conversation messages.
        # Since this is a single request,
        # we only send one user message.
        messages=[

            {

                # User message.
                "role": "user",

                # Prompt generated in prompt_service.py
                "content": prompt

            }

        ],

        # Temperature controls creativity.
        #
        # 0.0 -> Very deterministic
        # 1.0 -> Very creative
        #
        # We use 0.3 because DSA evaluation
        # should be consistent.
        temperature=0.3

    )


    # ----------------------------------------------
    # The API returns lots of information.
    #
    # We only need the generated text.
    #
    # response
    #   └── choices
    #         └── message
    #               └── content
    #
    # Return only the content.
    # ----------------------------------------------
    return response.choices[0].message.content