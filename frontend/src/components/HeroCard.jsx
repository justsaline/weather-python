import { useEffect, useRef } from 'react';
import { getHeroGradient } from '../utils/heroGradient';
import { getWeatherInfo } from '../utils/wmoCodeMap';
import { windDirection, formatTime12h, isNightTime } from '../utils/weatherUtils';
import { useWeatherStore } from '../store/weatherStore';
import BookmarkButton from './BookmarkButton';

function displayTemp(val, unit) {
  if (val == null) return '--';
  if (unit === 'F') return `${Math.round(val * 9 / 5 + 32)}°F`;
  return `${Math.round(val)}°C`;
}

export default function HeroCard({ onToggleUnit }) {
  const { currentWeather, dailyForecast, selectedLocation, temperatureUnit } = useWeatherStore();
  const gradientRef = useRef(null);

  const curr = currentWeather;
  const code = curr?.weather_code ?? 0;
  const info = getWeatherInfo(code);
  const night = isNightTime(
    new Date().toISOString(),
    dailyForecast?.sunrise?.[0],
    dailyForecast?.sunset?.[0]
  );

  useEffect(() => {
    if (!gradientRef.current) return;
    const grad = getHeroGradient(curr?.temperature_2m ?? 20, code, night);
    gradientRef.current.style.background = grad;
  }, [curr?.temperature_2m, code, night]);

  const { arrow, label: dirLabel } = windDirection(curr?.wind_direction_10m);

  const locationStr = selectedLocation
    ? selectedLocation.state
      ? `${selectedLocation.city}, ${selectedLocation.state}, ${selectedLocation.country}`
      : `${selectedLocation.city}, ${selectedLocation.country}`
    : 'Select a location';

  const nowStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

  return (
    <div
      ref={gradientRef}
      className="relative w-full rounded-3xl overflow-hidden p-6 sm:p-8 text-white shadow-2xl"
      style={{ transition: 'background 800ms ease', minHeight: 220 }}
    >
      {/* Location & bookmark */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-white/70 text-sm font-medium mb-0.5">📍 {locationStr}</p>
          <p className="text-white/50 text-xs">{nowStr}</p>
        </div>
        <BookmarkButton />
      </div>

      {/* Main temp + condition */}
      <div className="flex items-end gap-6 flex-wrap">
        <div>
          <button onClick={onToggleUnit} className="text-7xl font-bold leading-none hover:opacity-80 transition-opacity cursor-pointer select-none" title="Click to toggle °C/°F">
            {displayTemp(curr?.temperature_2m, temperatureUnit)}
          </button>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-3xl">{info.emoji}</span>
            <span className="text-lg font-medium text-white/90">{info.label}</span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex flex-col gap-1 text-sm text-white/80 ml-auto">
          <span>Feels like {displayTemp(curr?.apparent_temperature, temperatureUnit)}</span>
          <span>💧 Humidity {curr?.relative_humidity_2m ?? '--'}%</span>
          <span>{arrow} Wind {curr?.wind_speed_10m ?? '--'} km/h {dirLabel}</span>
          <span>🌞 UV {curr?.uv_index ?? '--'}</span>
        </div>
      </div>

      {/* Sunrise / Sunset */}
      {dailyForecast?.sunrise?.[0] && (
        <div className="flex gap-4 mt-4 text-sm text-white/70">
          <span>🌅 {formatTime12h(dailyForecast.sunrise[0])}</span>
          <span>🌇 {formatTime12h(dailyForecast.sunset[0])}</span>
        </div>
      )}
    </div>
  );
}
