import { useWeatherStore } from '../store/weatherStore';
import { windDirection } from '../utils/weatherUtils';

export default function WindCompass() {
  const { currentWeather } = useWeatherStore();
  const deg = currentWeather?.wind_direction_10m ?? 0;
  const speed = currentWeather?.wind_speed_10m ?? 0;
  const { label } = windDirection(deg);

  return (
    <div className="card p-4 flex flex-col items-center">
      <h3 className="text-sm font-semibold text-secondary uppercase tracking-wide mb-3 self-start">Wind</h3>
      <div className="relative w-20 h-20 mb-2">
        {/* Compass ring */}
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <circle cx={40} cy={40} r={36} fill="none" stroke="currentColor" strokeWidth={2} className="text-gray-200 dark:text-white/10" />
          {['N','E','S','W'].map((d, i) => {
            const a = i * 90 - 90;
            const x = 40 + 28 * Math.cos((a * Math.PI) / 180);
            const y = 40 + 28 * Math.sin((a * Math.PI) / 180);
            return <text key={d} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize={9} className="fill-gray-400 dark:fill-white/40 font-bold">{d}</text>;
          })}
          {/* Arrow */}
          <g transform={`rotate(${deg}, 40, 40)`}>
            <polygon points="40,14 43,40 40,46 37,40" fill="#3b82f6" />
            <polygon points="40,66 43,40 40,46 37,40" fill="#6b7280" />
          </g>
          <circle cx={40} cy={40} r={4} fill="#3b82f6" />
        </svg>
      </div>
      <p className="text-2xl font-bold text-primary">{speed} <span className="text-base font-normal text-secondary">km/h</span></p>
      <p className="text-xs text-secondary mt-1">{label} · {deg}°</p>
    </div>
  );
}
