import { useWeatherStore } from '../store/weatherStore';
import { getClothingSuggestions } from '../utils/clothingLogic';

export default function WhatToWear() {
  const { currentWeather, dailyForecast } = useWeatherStore();
  if (!currentWeather) return null;

  const temp = currentWeather.temperature_2m ?? 20;
  const precip = dailyForecast?.precipitation_probability_max?.[0] ?? 0;
  const uv = currentWeather.uv_index ?? 0;
  const wind = currentWeather.wind_speed_10m ?? 0;
  const suggestions = getClothingSuggestions(temp, precip, uv, wind);

  return (
    <div className="card p-4">
      <h3 className="text-sm font-semibold text-secondary uppercase tracking-wide mb-3">What to Wear</h3>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((s, i) => (
          <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/8 text-sm text-primary border border-black/8 dark:border-white/8">
            <span>{s.emoji}</span>
            <span>{s.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
