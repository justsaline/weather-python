const BACKEND = 'http://localhost:8000';

/** Fetch weather + hourly + daily from Open-Meteo */
export async function fetchWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,uv_index,visibility,surface_pressure,cloud_cover,precipitation_probability',
    hourly: 'temperature_2m,apparent_temperature,weather_code,precipitation_probability,relative_humidity_2m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset,uv_index_max',
    timezone: 'auto',
    forecast_days: 7,
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error('Weather fetch failed');
  return res.json();
}

/** Fetch geocoding results */
export async function fetchGeocode(query) {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=en&format=json`
  );
  if (!res.ok) throw new Error('Geocode fetch failed');
  return res.json();
}

/** Fetch air quality */
export async function fetchAirQuality(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: 'pm10,pm2_5,nitrogen_dioxide,ozone,us_aqi',
  });
  const res = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${params}`);
  if (!res.ok) throw new Error('Air quality fetch failed');
  return res.json();
}

/** Send chat message to backend */
export async function sendChatMessage(message, weatherContext, chatHistory) {
  const res = await fetch(`${BACKEND}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, weatherContext, chatHistory }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${text}`);
  }
  return res.json();
}

/** Fetch AI suggestions from backend */
export async function fetchAISuggestions(weatherContext) {
  const res = await fetch(`${BACKEND}/api/suggestions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ weatherContext }),
  });
  if (!res.ok) throw new Error('Suggestions request failed');
  return res.json();
}

/** Check backend health */
export async function checkBackendHealth() {
  try {
    const res = await fetch(`${BACKEND}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch { return false; }
}
