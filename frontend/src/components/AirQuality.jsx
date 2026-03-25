import { aqiInfo } from '../utils/weatherUtils';
import { useWeatherStore } from '../store/weatherStore';

function Ring({ aqi }) {
  const r = 44, cx = 56, cy = 56, stroke = 8;
  const circ = 2 * Math.PI * r;
  const { color, status } = aqiInfo(aqi ?? 0);
  const pct = Math.min((aqi ?? 0) / 500, 1);
  const dash = pct * circ;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex justify-center items-center w-[112px] h-[112px]">
        <svg width={112} height={112} className="-rotate-90">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-gray-200 dark:text-white/10" />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={stroke}
            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 1s ease' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-3xl font-bold text-primary leading-tight">{aqi ?? '--'}</span>
          <span className="text-[10px] font-semibold text-secondary uppercase tracking-widest">AQI</span>
        </div>
      </div>
      <span className="text-sm font-semibold" style={{ color }}>{status}</span>
    </div>
  );
}

export default function AirQuality() {
  const { airQuality } = useWeatherStore();
  const curr = airQuality?.current;
  const aqi = curr?.us_aqi;
  const { color } = aqiInfo(aqi ?? 0);

  const pollutants = [
    { key: 'PM2.5', val: curr?.pm2_5, unit: 'µg/m³' },
    { key: 'PM10',  val: curr?.pm10,  unit: 'µg/m³' },
    { key: 'NO₂',   val: curr?.nitrogen_dioxide, unit: 'µg/m³' },
    { key: 'O₃',    val: curr?.ozone, unit: 'µg/m³' },
  ];

  return (
    <div className="card p-4">
      <h3 className="text-sm font-semibold text-secondary uppercase tracking-wide mb-3">Air Quality</h3>
      <div className="flex justify-center mb-4 mt-2">
        <Ring aqi={aqi} />
      </div>
      <div className="grid grid-cols-2 gap-2 mt-2">
        {pollutants.map(p => (
          <div key={p.key} className="bg-black/5 dark:bg-white/5 rounded-xl p-2.5 flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
              <span className="text-xs text-secondary font-medium">{p.key}</span>
            </div>
            <span className="text-base font-bold text-primary">{p.val != null ? p.val.toFixed(1) : '--'}</span>
            <span className="text-xs text-secondary">{p.unit}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
