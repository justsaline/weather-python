import { useWeatherStore } from '../store/weatherStore';
import { dewPoint } from '../utils/weatherUtils';

export default function HumidityCard() {
  const { currentWeather } = useWeatherStore();
  const humidity = currentWeather?.relative_humidity_2m ?? 0;
  const temp = currentWeather?.temperature_2m ?? 20;
  const dp = dewPoint(temp, humidity);

  const pct = Math.min(humidity / 100, 1);

  return (
    <div className="card p-4 flex flex-col">
      <h3 className="text-sm font-semibold text-secondary uppercase tracking-wide mb-3">Humidity</h3>
      <div className="flex flex-col items-center gap-2">
        <p className="text-4xl font-bold text-primary">{humidity}<span className="text-lg text-secondary">%</span></p>
        <div className="w-full h-2 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-blue-300 to-blue-500 transition-all duration-700" style={{ width: `${pct * 100}%` }} />
        </div>
        <p className="text-xs text-secondary">Dew point: {dp != null ? `${dp}°C` : '--'}</p>
      </div>
    </div>
  );
}
