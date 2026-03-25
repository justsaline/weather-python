from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from utils.weather_context import build_system_prompt
from utils.gemini import get_gemini_response

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    weatherContext: dict = {}
    chatHistory: list[dict] = []


@router.post("/chat")
async def chat(request: ChatRequest):
    try:
        system_prompt = build_system_prompt(request.weatherContext)
        reply = await get_gemini_response(
            system_prompt=system_prompt,
            user_message=request.message,
            history=request.chatHistory[-10:],  # Last 10 messages
        )
        return {"reply": reply}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
