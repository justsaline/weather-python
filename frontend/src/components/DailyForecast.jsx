import { useWeatherStore } from '../store/weatherStore';
import { getWeatherInfo } from '../utils/wmoCodeMap';
import { Droplets } from 'lucide-react';

export default function DailyForecast() {
  const { dailyForecast } = useWeatherStore();
  if (!dailyForecast?.time) return null;

  const times = dailyForecast.time;
  const allTemps = [...(dailyForecast.temperature_2m_max ?? []), ...(dailyForecast.temperature_2m_min ?? [])];
  const globalMin = Math.min(...allTemps);
  const globalMax = Math.max(...allTemps);

  return (
    <div className="card p-4">
      <h3 className="text-sm font-semibold text-secondary uppercase tracking-wide mb-3">7-Day Forecast</h3>
      <div className="flex flex-col divide-y divide-black/5 dark:divide-white/5">
        {times.map((d, i) => {
          const date = new Date(d);
          const dayName = i === 0 ? 'Today' : date.toLocaleDateString('en', { weekday: 'short' });
          const code = dailyForecast.weather_code?.[i] ?? 0;
          const { emoji } = getWeatherInfo(code);
          const max = dailyForecast.temperature_2m_max?.[i];
          const min = dailyForecast.temperature_2m_min?.[i];
          const precip = dailyForecast.precipitation_probability_max?.[i] ?? 0;

          // Bar positioning
          const range = globalMax - globalMin || 1;
          const left = ((min - globalMin) / range) * 100;
          const width = ((max - min) / range) * 100;

          return (
            <div key={d} className={`flex items-center gap-3 py-2.5 ${i === 0 ? 'bg-blue-500/5 -mx-4 px-4 rounded-xl' : ''}`}>
              <span className="w-10 text-sm font-medium text-primary flex-shrink-0">{dayName}</span>
              <span className="text-xl flex-shrink-0">{emoji}</span>
              <span className={`text-xs flex items-center gap-0.5 flex-shrink-0 w-10 ${precip > 50 ? 'text-blue-500' : 'text-secondary'}`}>
                <Droplets size={11} />{precip}%
              </span>

              {/* Temp range bar */}
              <div className="flex-1 flex items-center gap-2 min-w-0">
                <span className="text-xs text-secondary w-8 text-right flex-shrink-0">{min != null ? `${Math.round(min)}°` : ''}</span>
                <div className="flex-1 h-1.5 bg-gray-200 dark:bg-white/10 rounded-full relative overflow-hidden">
                  <div className="absolute h-full rounded-full" style={{
                    left: `${left}%`, width: `${Math.max(width, 4)}%`,
                    background: 'linear-gradient(90deg, #60a5fa, #fb923c)'
                  }} />
                </div>
                <span className="text-xs text-primary font-medium w-8 flex-shrink-0">{max != null ? `${Math.round(max)}°` : ''}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
