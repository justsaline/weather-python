import { useEffect, useState, useRef } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { useWeatherStore } from '../store/weatherStore';
import { fetchAISuggestions } from '../utils/api';

const FALLBACK = [
  { icon: '🌡️', title: 'Monitor conditions', detail: 'Keep an eye on temperature changes throughout the day.' },
  { icon: '☂️', title: 'Carry an umbrella', detail: 'Weather can be unpredictable — better safe than sorry.' },
  { icon: '🧴', title: 'Protect your skin', detail: 'Apply sunscreen if you will be outdoors for extended periods.' },
];

export default function AIInsightsPanel() {
  const { aiSuggestions, setAiSuggestions, suggestionsLoading, setSuggestionsLoading, buildWeatherContext, currentWeather } = useWeatherStore();
  const [expanded, setExpanded] = useState(null);
  const loadedFor = useRef(null);

  async function load() {
    setSuggestionsLoading(true);
    try {
      const ctx = buildWeatherContext();
      const data = await fetchAISuggestions(ctx);
      setAiSuggestions(data.suggestions ?? FALLBACK);
    } catch {
      setAiSuggestions(FALLBACK);
    } finally {
      setSuggestionsLoading(false);
    }
  }

  useEffect(() => {
    if (!currentWeather) return;
    const key = JSON.stringify({ t: currentWeather.temperature_2m, c: currentWeather.weather_code });
    if (loadedFor.current === key) return;
    loadedFor.current = key;
    load();
  }, [currentWeather]);

  const cards = aiSuggestions.length > 0 ? aiSuggestions : FALLBACK;
  const pastelBgs = [
    'from-blue-500/10 to-indigo-500/10',
    'from-emerald-500/10 to-teal-500/10',
    'from-orange-500/10 to-amber-500/10',
    'from-purple-500/10 to-pink-500/10',
  ];

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-secondary uppercase tracking-wide">
          <Sparkles size={14} className="text-yellow-400" /> AI Insights
        </h3>
        <button onClick={load} disabled={suggestionsLoading} className="p-1.5 rounded-full hover:bg-black/8 dark:hover:bg-white/8 transition-all disabled:opacity-50">
          <RefreshCw size={13} className={`text-secondary ${suggestionsLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {suggestionsLoading ? (
        <div className="flex flex-col gap-3">
          {[1,2,3].map(i => (
            <div key={i} className="h-16 rounded-xl bg-gray-200 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {cards.map((s, i) => (
            <button key={i} onClick={() => setExpanded(expanded === i ? null : i)}
              className={`text-left p-3 rounded-xl bg-gradient-to-r ${pastelBgs[i % pastelBgs.length]} border border-black/5 dark:border-white/5 transition-all hover:scale-[1.01] active:scale-[0.99]`}>
              <div className="flex items-start gap-2">
                <span className="text-xl flex-shrink-0">{s.icon}</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-primary">{s.title}</p>
                  <p className={`text-xs text-secondary mt-0.5 ${expanded === i ? '' : 'line-clamp-1'}`}>{s.detail}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
