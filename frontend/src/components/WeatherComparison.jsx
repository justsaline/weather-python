import { useState, useEffect } from 'react';
import { X, ArrowLeftRight } from 'lucide-react';
import { fetchWeather, fetchAirQuality } from '../utils/api';
import { fetchGeocode } from '../utils/api';
import { getWeatherInfo } from '../utils/wmoCodeMap';
import { uvInfo, aqiInfo } from '../utils/weatherUtils';
import { useWeatherStore } from '../store/weatherStore';

function MetricRow({ label, val1, val2, unit = '', lowerIsBetter = false }) {
  const n1 = parseFloat(val1), n2 = parseFloat(val2);
  const both = !isNaN(n1) && !isNaN(n2);
  const c1 = both ? (lowerIsBetter === (n1 < n2) ? 'bg-green-500/15 text-green-600 dark:text-green-400' : 'bg-red-500/10 text-red-500/80') : '';
  const c2 = both ? (lowerIsBetter === (n2 < n1) ? 'bg-green-500/15 text-green-600 dark:text-green-400' : 'bg-red-500/10 text-red-500/80') : '';
  return (
    <div className="flex items-center text-sm">
      <span className="w-24 text-secondary text-xs flex-shrink-0">{label}</span>
      <span className={`flex-1 text-center py-1 px-2 rounded-lg font-semibold ${c1}`}>{val1 ?? '--'}{unit}</span>
      <span className={`flex-1 text-center py-1 px-2 rounded-lg font-semibold ${c2}`}>{val2 ?? '--'}{unit}</span>
    </div>
  );
}

export default function WeatherComparison({ onClose }) {
  const { currentWeather, dailyForecast, airQuality, selectedLocation } = useWeatherStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [compLoc, setCompLoc] = useState(null);
  const [compWeather, setCompWeather] = useState(null);
  const [compAir, setCompAir] = useState(null);
  const [loading, setLoading] = useState(false);

  async function search(q) {
    if (!q.trim()) { setResults([]); return; }
    try {
      const data = await fetchGeocode(q);
      setResults(data.results ?? []);
    } catch { setResults([]); }
  }

  async function selectComp(loc) {
    setCompLoc(loc);
    setResults([]);
    setQuery(loc.name ?? loc.city ?? '');
    setLoading(true);
    try {
      const [w, a] = await Promise.all([
        fetchWeather(loc.latitude, loc.longitude),
        fetchAirQuality(loc.latitude, loc.longitude),
      ]);
      setCompWeather(w);
      setCompAir(a);
    } catch { }
    setLoading(false);
  }

  const c1 = currentWeather;
  const c2 = compWeather?.current;
  const code1 = c1?.weather_code ?? 0, code2 = c2?.weather_code ?? 0;

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-secondary uppercase tracking-wide">
          <ArrowLeftRight size={14} /> Compare Locations
        </h3>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-secondary"><X size={15} /></button>
      </div>

      {/* Search for comparison city */}
      <div className="relative mb-4">
        <input
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); search(e.target.value); }}
          placeholder="Search city to compare..."
          className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm text-primary placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all border border-transparent focus:border-blue-500/30"
        />
        {results.length > 0 && (
          <div className="absolute top-full mt-1 left-0 right-0 bg-white dark:bg-[#2c2c2e] rounded-xl shadow-xl border border-black/5 dark:border-white/10 overflow-hidden z-10 max-h-48 overflow-y-auto">
            {results.map((r, i) => (
              <div key={i} onClick={() => selectComp({ ...r, city: r.name })}
                className="px-3 py-2.5 text-sm text-primary cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 truncate">
                {r.name}{r.admin1 ? `, ${r.admin1}` : ''}, {r.country}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Headers */}
      <div className="flex items-center text-xs font-bold text-secondary mb-2">
        <span className="w-24 flex-shrink-0" />
        <span className="flex-1 text-center truncate">{selectedLocation?.city ?? '--'}</span>
        <span className="flex-1 text-center truncate">{compLoc?.city ?? '--'}</span>
      </div>

      {loading ? (
        <div className="h-40 animate-pulse bg-gray-200 dark:bg-white/5 rounded-xl" />
      ) : (
        <div className="flex flex-col gap-1.5">
          <MetricRow label="Condition" val1={getWeatherInfo(code1).emoji} val2={compWeather ? getWeatherInfo(code2).emoji : null} />
          <MetricRow label="Temp (°C)" val1={c1?.temperature_2m?.toFixed(1)} val2={c2?.temperature_2m?.toFixed(1)} unit="°" lowerIsBetter={true} />
          <MetricRow label="Feels Like" val1={c1?.apparent_temperature?.toFixed(1)} val2={c2?.apparent_temperature?.toFixed(1)} unit="°" lowerIsBetter={true} />
          <MetricRow label="Humidity" val1={c1?.relative_humidity_2m} val2={c2?.relative_humidity_2m} unit="%" lowerIsBetter={true} />
          <MetricRow label="Wind" val1={c1?.wind_speed_10m?.toFixed(0)} val2={c2?.wind_speed_10m?.toFixed(0)} unit=" km/h" lowerIsBetter={true} />
          <MetricRow label="UV Index" val1={c1?.uv_index?.toFixed(0)} val2={c2?.uv_index?.toFixed(0)} lowerIsBetter={true} />
          <MetricRow label="AQI" val1={airQuality?.current?.us_aqi} val2={compAir?.current?.us_aqi} lowerIsBetter={true} />
        </div>
      )}
    </div>
  );
}
