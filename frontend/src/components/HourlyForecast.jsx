import { useEffect, useRef, useState } from 'react';
import { useWeatherStore } from '../store/weatherStore';
import { getWeatherInfo } from '../utils/wmoCodeMap';
import { formatHour } from '../utils/weatherUtils';

export default function HourlyForecast() {
  const { hourlyForecast } = useWeatherStore();
  const [mode, setMode] = useState('temp'); // 'temp' | 'feels'
  const scrollRef = useRef(null);

  if (!hourlyForecast) return null;

  const now = new Date();
  const currentHour = now.getHours();

  // Get next 24 hours starting from current hour
  const times = hourlyForecast.time ?? [];
  const startIdx = times.findIndex(t => {
    const h = new Date(t).getHours();
    return h >= currentHour;
  });
  const idx = startIdx >= 0 ? startIdx : 0;
  const hours = times.slice(idx, idx + 24);

  // Scroll to active hour
  useEffect(() => {
    if (scrollRef.current) {
      const activeEl = scrollRef.current.querySelector('.active-hour');
      activeEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [hourlyForecast]);

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-secondary uppercase tracking-wide">Hourly Forecast</h3>
        <div className="flex bg-black/5 dark:bg-white/5 rounded-lg p-0.5 gap-0.5">
          {['temp', 'feels'].map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${mode === m ? 'bg-white dark:bg-white/10 shadow text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}>
              {m === 'temp' ? 'Temp' : 'Feels Like'}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden">
        <div ref={scrollRef} className="flex gap-3 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
          {hours.map((t, i) => {
            const absIdx = idx + i;
            const isActive = i === 0;
            const temp = mode === 'temp'
              ? hourlyForecast.temperature_2m?.[absIdx]
              : hourlyForecast.apparent_temperature?.[absIdx];
            const code = hourlyForecast.weather_code?.[absIdx] ?? 0;
            const { emoji } = getWeatherInfo(code);
            return (
              <div key={t} className={`flex flex-col items-center gap-1 min-w-[60px] px-2 py-2 rounded-2xl transition-all flex-shrink-0 ${isActive ? 'active-hour bg-blue-500/20 ring-1 ring-blue-500/30' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}>
                <span className="text-xs text-secondary font-medium">{i === 0 ? 'Now' : formatHour(t)}</span>
                <span className="text-lg">{emoji}</span>
                <span className="text-sm font-semibold text-primary">{temp != null ? `${Math.round(temp)}°` : '--'}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
