export const wmoCodeMap = {
  0:  { label: 'Clear Sky',            emoji: '☀️' },
  1:  { label: 'Mainly Clear',         emoji: '🌤️' },
  2:  { label: 'Partly Cloudy',        emoji: '⛅' },
  3:  { label: 'Overcast',             emoji: '☁️' },
  45: { label: 'Foggy',               emoji: '🌫️' },
  48: { label: 'Rime Fog',            emoji: '🌫️' },
  51: { label: 'Light Drizzle',       emoji: '🌦️' },
  53: { label: 'Moderate Drizzle',    emoji: '🌦️' },
  55: { label: 'Dense Drizzle',       emoji: '🌧️' },
  56: { label: 'Light Freezing Drizzle', emoji: '🌧️' },
  57: { label: 'Heavy Freezing Drizzle', emoji: '❄️🌧️' },
  61: { label: 'Slight Rain',         emoji: '🌧️' },
  63: { label: 'Moderate Rain',       emoji: '🌧️' },
  65: { label: 'Heavy Rain',          emoji: '🌧️' },
  66: { label: 'Light Freezing Rain', emoji: '🌨️' },
  67: { label: 'Heavy Freezing Rain', emoji: '🌨️' },
  71: { label: 'Slight Snow',         emoji: '🌨️' },
  73: { label: 'Moderate Snow',       emoji: '❄️' },
  75: { label: 'Heavy Snow',          emoji: '❄️' },
  77: { label: 'Snow Grains',         emoji: '🌨️' },
  80: { label: 'Slight Showers',      emoji: '🌦️' },
  81: { label: 'Moderate Showers',    emoji: '🌧️' },
  82: { label: 'Violent Showers',     emoji: '⛈️' },
  85: { label: 'Slight Snow Showers', emoji: '🌨️' },
  86: { label: 'Heavy Snow Showers',  emoji: '❄️' },
  95: { label: 'Thunderstorm',        emoji: '⛈️' },
  96: { label: 'Thunderstorm w/ Hail', emoji: '⛈️' },
  99: { label: 'Thunderstorm w/ Heavy Hail', emoji: '🌩️' },
};

export function getWeatherInfo(code) {
  return wmoCodeMap[code] ?? { label: 'Unknown', emoji: '🌡️' };
}
