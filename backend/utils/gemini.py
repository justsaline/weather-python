import os
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
if api_key and api_key != "your_gemini_api_key_here":
    genai.configure(api_key=api_key)
    _configured = True
else:
    _configured = False


async def get_gemini_response(
    system_prompt: str, user_message: str, history: list[dict]
) -> str:
    if not _configured:
        return (
            "⚠️ Gemini API key not configured. Please add your GEMINI_API_KEY to backend/.env "
            "and restart the backend server. Get a free key at https://aistudio.google.com"
        )
    try:
        model = genai.GenerativeModel(
            model_name="gemini-3.1-flash-lite-preview",
            system_instruction=system_prompt,
        )

        # Build conversation history for the model
        gemini_history = []
        for msg in history:
            role = "user" if msg.get("role") == "user" else "model"
            gemini_history.append({"role": role, "parts": [msg.get("content", "")]})

        chat = model.start_chat(history=gemini_history)
        response = chat.send_message(user_message)
        return response.text
    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg or "Quota exceeded" in error_msg:
            return "Whoa there, I'm receiving too many requests! Google imposes a 15-request-per-minute limit on free-tier API keys. Please wait about 15 seconds and try again. ✨"
        return f"I'm sorry, I encountered an error: {error_msg}. Please try again."
