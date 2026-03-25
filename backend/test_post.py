import httpx
import asyncio

async def main():
    payload = {
        "message": "Hello",
        "weatherContext": {
            "location": {"city": "London"}
        },
        "chatHistory": []
    }
    async with httpx.AsyncClient() as client:
        r = await client.post("http://localhost:8000/api/chat", json=payload)
        print("Status code:", r.status_code)
        print("Body:", r.text)

asyncio.run(main())
