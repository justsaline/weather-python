import { getMoonPhase, formatTime12h } from '../utils/weatherUtils';
import { useWeatherStore } from '../store/weatherStore';

export default function SunriseSunset() {
  const { dailyForecast } = useWeatherStore();
  const sunrise = dailyForecast?.sunrise?.[0];
  const sunset = dailyForecast?.sunset?.[0];
  const moon = getMoonPhase(new Date());

  return (
    <div className="card p-4">
      <h3 className="text-sm font-semibold text-secondary uppercase tracking-wide mb-3">Sun & Moon</h3>
      <div className="flex items-center justify-around">
        <div className="flex flex-col items-center gap-1">
          <span className="text-3xl">🌅</span>
          <p className="text-xs text-secondary">Sunrise</p>
          <p className="text-sm font-semibold text-primary">{formatTime12h(sunrise)}</p>
        </div>
        <div className="w-px h-12 bg-black/10 dark:bg-white/10" />
        <div className="flex flex-col items-center gap-1">
          <span className="text-3xl">🌇</span>
          <p className="text-xs text-secondary">Sunset</p>
          <p className="text-sm font-semibold text-primary">{formatTime12h(sunset)}</p>
        </div>
        <div className="w-px h-12 bg-black/10 dark:bg-white/10" />
        <div className="flex flex-col items-center gap-1">
          <span className="text-3xl">{moon.emoji}</span>
          <p className="text-xs text-secondary">Moon</p>
          <p className="text-sm font-semibold text-primary text-center" style={{ fontSize: 10 }}>{moon.name}</p>
        </div>
      </div>
    </div>
  );
}
