import json
from fastapi import APIRouter
from pydantic import BaseModel
from utils.weather_context import build_system_prompt
from utils.gemini import get_gemini_response

router = APIRouter()

FALLBACK_SUGGESTIONS = [
    {
        "icon": "🌡️",
        "title": "Check the temperature trend",
        "detail": "Monitor temperature changes throughout the day to plan your activities accordingly.",
    },
    {
        "icon": "☂️",
        "title": "Be prepared for rain",
        "detail": "Keep an umbrella handy and wear water-resistant footwear just in case.",
    },
    {
        "icon": "🌬️",
        "title": "Watch the wind conditions",
        "detail": "Strong winds can affect outdoor activities. Secure any loose outdoor items.",
    },
]


class SuggestionsRequest(BaseModel):
    weatherContext: dict = {}


@router.post("/suggestions")
async def suggestions(request: SuggestionsRequest):
    try:
        weather_summary = build_system_prompt(request.weatherContext)
        prompt = f"""Based on this weather data:
{weather_summary}

Return EXACTLY a JSON array of 3-4 weather-based activity or safety suggestions.
Each object must have exactly these fields:
- "icon": a single emoji string
- "title": a short punchy title under 8 words
- "detail": 1-2 sentence explanation with practical advice

Rules:
- Respond with ONLY a raw JSON array
- No markdown, no backticks, no explanation
- Just the JSON array starting with [ and ending with ]
- Make suggestions specific to the actual weather conditions provided
- Be creative and actionable, not generic"""

        raw = await get_gemini_response(
            system_prompt="You are a JSON-only weather suggestions API. Never include markdown or explanation. Only output raw JSON.",
            user_message=prompt,
            history=[],
        )

        # Strip markdown if present
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("```")[1]
            if cleaned.startswith("json"):
                cleaned = cleaned[4:]
        cleaned = cleaned.strip().strip("`")

        parsed = json.loads(cleaned)
        if isinstance(parsed, list) and len(parsed) > 0:
            return {"suggestions": parsed}
        return {"suggestions": FALLBACK_SUGGESTIONS}
    except Exception:
        return {"suggestions": FALLBACK_SUGGESTIONS}
