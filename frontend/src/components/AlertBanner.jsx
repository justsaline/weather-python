import { useWeatherStore } from '../store/weatherStore';
import { generateAlerts } from '../utils/weatherUtils';

export default function AlertBanner() {
  const { currentWeather, hourlyForecast, dailyForecast } = useWeatherStore();
  if (!currentWeather) return null;

  const alerts = generateAlerts(hourlyForecast, currentWeather, dailyForecast);

  return (
    <div className="card p-4">
      <h3 className="text-sm font-semibold text-secondary uppercase tracking-wide mb-3">Weather Alerts</h3>
      {alerts.length === 0 ? (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-green-500/10 border border-green-500/20">
          <span className="text-xl">✅</span>
          <div>
            <p className="text-sm font-semibold text-green-500">All clear</p>
            <p className="text-xs text-secondary">No severe weather alerts</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {alerts.map((a, i) => (
            <div key={i} className={`flex items-start gap-3 p-3 rounded-xl bg-black/5 dark:bg-white/5 border-l-4 ${a.color}`}>
              <span className="text-xl flex-shrink-0">{a.icon}</span>
              <div>
                <p className="text-sm font-semibold text-primary">{a.title}</p>
                <p className="text-xs text-secondary mt-0.5">{a.desc}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
