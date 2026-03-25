/** Convert degrees to compass direction arrow + label */
export function windDirection(deg) {
  if (deg === undefined || deg === null) return { arrow: '↑', label: 'N' };
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  const arrows = ['↑','↗','→','↘','↓','↙','←','↖'];
  const idx = Math.round(deg / 45) % 8;
  return { arrow: arrows[idx], label: dirs[idx] };
}

/** Calculate dew point from temperature (C) and relative humidity (%) */
export function dewPoint(tempC, humidity) {
  if (tempC == null || humidity == null) return null;
  const a = 17.27, b = 237.3;
  const gamma = (a * tempC) / (b + tempC) + Math.log(humidity / 100);
  return Math.round((b * gamma) / (a - gamma) * 10) / 10;
}

/** Get moon phase emoji and name from a Date */
export function getMoonPhase(date = new Date()) {
  const known = new Date('2000-01-06');
  const diff = (date - known) / (1000 * 60 * 60 * 24);
  const cycle = 29.53058867;
  const phase = ((diff % cycle) + cycle) % cycle;

  if (phase < 1.85)   return { emoji: '🌑', name: 'New Moon' };
  if (phase < 5.54)   return { emoji: '🌒', name: 'Waxing Crescent' };
  if (phase < 9.22)   return { emoji: '🌓', name: 'First Quarter' };
  if (phase < 12.92)  return { emoji: '🌔', name: 'Waxing Gibbous' };
  if (phase < 16.61)  return { emoji: '🌕', name: 'Full Moon' };
  if (phase < 20.30)  return { emoji: '🌖', name: 'Waning Gibbous' };
  if (phase < 23.99)  return { emoji: '🌗', name: 'Last Quarter' };
  if (phase < 27.68)  return { emoji: '🌘', name: 'Waning Crescent' };
  return { emoji: '🌑', name: 'New Moon' };
}

/** Format ISO time string to 12-hour format */
export function formatTime12h(isoString) {
  if (!isoString) return '--';
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  } catch { return '--'; }
}

/** UV Index → color class and label */
export function uvInfo(uvi) {
  if (uvi <= 2)  return { color: '#4ade80', label: 'Low',       tailwind: 'text-green-400' };
  if (uvi <= 5)  return { color: '#facc15', label: 'Moderate',  tailwind: 'text-yellow-400' };
  if (uvi <= 7)  return { color: '#fb923c', label: 'High',      tailwind: 'text-orange-400' };
  if (uvi <= 10) return { color: '#f87171', label: 'Very High', tailwind: 'text-red-400' };
  return { color: '#c084fc', label: 'Extreme', tailwind: 'text-purple-400' };
}

/** AQI → color and status */
export function aqiInfo(aqi) {
  if (aqi <= 50)  return { color: '#4ade80', status: 'Good' };
  if (aqi <= 100) return { color: '#facc15', status: 'Moderate' };
  if (aqi <= 150) return { color: '#fb923c', status: 'Unhealthy for Sensitive Groups' };
  if (aqi <= 200) return { color: '#f87171', status: 'Unhealthy' };
  if (aqi <= 300) return { color: '#c084fc', status: 'Very Unhealthy' };
  return { color: '#be123c', status: 'Hazardous' };
}

/** Celsius to Fahrenheit */
export function toF(c) { return Math.round(c * 9 / 5 + 32); }

/** Format hour string for hourly strip */
export function formatHour(timeStr) {
  if (!timeStr) return '';
  const h = parseInt(timeStr.split('T')[1]?.split(':')[0] ?? 0);
  if (h === 0) return '12 AM';
  if (h < 12) return `${h} AM`;
  if (h === 12) return '12 PM';
  return `${h - 12} PM`;
}

/** Check if a given UTC time is night at the given sunrise/sunset ISO strings */
export function isNightTime(currentIso, sunriseIso, sunsetIso) {
  if (!currentIso || !sunriseIso || !sunsetIso) return false;
  const now = new Date(currentIso).getTime();
  const rise = new Date(sunriseIso).getTime();
  const set = new Date(sunsetIso).getTime();
  return now < rise || now > set;
}

/** Generate weather alerts from data */
export function generateAlerts(hourly, current, daily) {
  const alerts = [];
  // Next 6 hours rain
  const nextPrecip = hourly?.precipitation_probability?.slice(0, 6) ?? [];
  if (nextPrecip.some(p => p > 60)) {
    alerts.push({ type: 'rain', color: 'border-blue-500', icon: '🌧️', title: 'Rain likely soon', desc: 'Possible rain in the next 6 hours — bring an umbrella.' });
  }
  // Thunderstorm
  const stormCodes = [95, 96, 99];
  const nextCodes = hourly?.weather_code?.slice(0, 3) ?? [];
  if (stormCodes.includes(current?.weather_code) || nextCodes.some(c => stormCodes.includes(c))) {
    alerts.push({ type: 'storm', color: 'border-red-700', icon: '⛈️', title: 'Thunderstorm likely', desc: 'Stay indoors and avoid open areas or tall structures.' });
  }
  // UV
  if ((current?.uv_index ?? 0) > 8) {
    alerts.push({ type: 'uv', color: 'border-orange-500', icon: '☀️', title: 'Very high UV', desc: 'Apply SPF 50+ and limit midday sun exposure.' });
  }
  // Wind
  if ((current?.wind_speed_10m ?? 0) > 50) {
    alerts.push({ type: 'wind', color: 'border-gray-400', icon: '💨', title: 'Strong winds expected', desc: 'Secure loose outdoor items and drive carefully.' });
  }
  return alerts;
}
