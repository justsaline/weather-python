import { uvInfo } from '../utils/weatherUtils';
import { useWeatherStore } from '../store/weatherStore';

export default function UVIndex() {
  const { currentWeather, dailyForecast } = useWeatherStore();
  const uv = currentWeather?.uv_index ?? 0;
  const maxUv = dailyForecast?.uv_index_max?.[0] ?? uv;
  const { color, label } = uvInfo(uv);

  const pct = Math.min(uv / 12, 1);
  const r = 44, cx = 56, cy = 60;
  const startAngle = 180, endAngle = 0;
  const sweep = (1 - pct) * 180;
  const rad = (a) => (a * Math.PI) / 180;
  const arcX = cx + r * Math.cos(rad(sweep + 180));
  const arcY = cy + r * Math.sin(rad(sweep + 180));

  return (
    <div className="card p-4 flex flex-col">
      <h3 className="text-sm font-semibold text-secondary uppercase tracking-wide mb-2">UV Index</h3>
      <div className="flex flex-col items-center">
        <svg width={112} height={70} viewBox="0 0 112 70">
          <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="currentColor" strokeWidth={8} className="text-gray-200 dark:text-white/10" strokeLinecap="round" />
          <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${arcX} ${arcY}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" style={{ transition: 'd 1s ease, stroke 0.5s ease' }} />
          <text x={cx} y={cy - 4} textAnchor="middle" fontSize={20} fontWeight={700} fill={color}>{uv.toFixed(0)}</text>
        </svg>
        <p className="text-sm font-semibold mt-1" style={{ color }}>{label}</p>
        <p className="text-xs text-secondary mt-0.5">Max today: {maxUv.toFixed(0)}</p>
      </div>
    </div>
  );
}
