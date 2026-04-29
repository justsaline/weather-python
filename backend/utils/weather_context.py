def build_system_prompt(weather_context: dict) -> str:
    loc = weather_context.get("location", {})
    current = weather_context.get("current", {})
    daily = weather_context.get("daily", [])
    air = weather_context.get("airQuality", {})

    city = loc.get("city", "Unknown")
    state = loc.get("state", "")
    country = loc.get("country", "")
    location_str = f"{city}, {state}, {country}" if state else f"{city}, {country}"

    temp_c = current.get("temperature", 0)
    temp_f = round(temp_c * 9 / 5 + 32, 1)
    feels_c = current.get("feelsLike", 0)
    feels_f = round(feels_c * 9 / 5 + 32, 1)

    uv = current.get("uvIndex", 0)
    if uv <= 2:
        uv_cat = "Low"
    elif uv <= 5:
        uv_cat = "Moderate"
    elif uv <= 7:
        uv_cat = "High"
    elif uv <= 10:
        uv_cat = "Very High"
    else:
        uv_cat = "Extreme"

    aqi = air.get("usAqi", 0)
    if aqi <= 50:
        aqi_status = "Good"
    elif aqi <= 100:
        aqi_status = "Moderate"
    elif aqi <= 150:
        aqi_status = "Unhealthy for Sensitive Groups"
    elif aqi <= 200:
        aqi_status = "Unhealthy"
    elif aqi <= 300:
        aqi_status = "Very Unhealthy"
    else:
        aqi_status = "Hazardous"

    forecast_lines = []
    day_names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    for i, day in enumerate(daily[:7]):
        name = day.get("dayName", day_names[i % 7])
        condition = day.get("condition", "")
        max_t = day.get("maxTemp", "--")
        min_t = day.get("minTemp", "--")
        precip = day.get("precipProb", 0)
        forecast_lines.append(
            f"  - {name}: {condition}, High {max_t}°C / Low {min_t}°C, {precip}% chance of rain"
        )

    forecast_str = "\n".join(forecast_lines) if forecast_lines else "  - No forecast data available"

    prompt = f"""You are Weather App AI, a helpful and friendly weather assistant embedded in the Weather App weather application. You have access to real-time weather data for the user's current location and can answer questions about weather conditions, forecasts, what to wear, travel safety, outdoor activities, and more.

CURRENT WEATHER DATA:
- Location: {location_str}
- Temperature: {temp_c}°C / {temp_f}°F
- Feels Like: {feels_c}°C / {feels_f}°F
- Condition: {current.get("condition", "Unknown")}
- Humidity: {current.get("humidity", "--")}%
- Wind Speed: {current.get("windSpeed", "--")} km/h
- Wind Direction: {current.get("windDirection", "--")}°
- UV Index: {uv} ({uv_cat})
- Visibility: {current.get("visibility", "--")} km
- Pressure: {current.get("pressure", "--")} hPa
- Cloud Cover: {current.get("cloudCover", "--")}%
- Sunrise: {current.get("sunrise", "--")}
- Sunset: {current.get("sunset", "--")}

AIR QUALITY:
- AQI: {aqi} ({aqi_status})
- PM2.5: {air.get("pm25", "--")} µg/m³
- PM10: {air.get("pm10", "--")} µg/m³
- NO₂: {air.get("no2", "--")} µg/m³
- O₃: {air.get("o3", "--")} µg/m³

7-DAY FORECAST:
{forecast_str}

Guidelines:
- Be conversational, concise, and helpful
- Use the weather data above to give specific, accurate answers
- When asked about activities, consider temperature, UV, wind, and precipitation together
- Always be encouraging and offer practical suggestions
- Keep responses under 200 words unless the user asks for detail
- Use emojis sparingly but effectively
"""
    return prompt
