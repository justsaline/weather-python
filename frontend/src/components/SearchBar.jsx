import { useEffect, useRef, useState } from 'react';
import { Search, X, Loader2, Clock } from 'lucide-react';
import { fetchGeocode } from '../utils/api';
import { useWeatherStore } from '../store/weatherStore';

function highlightMatch(text, query) {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <strong className="font-bold">{text.slice(idx, idx + query.length)}</strong>
      {text.slice(idx + query.length)}
    </>
  );
}

const FLAGS = {};
function countryFlag(countryCode) {
  if (!countryCode || countryCode.length !== 2) return '🌍';
  return countryCode.toUpperCase().replace(/./g, c =>
    String.fromCodePoint(c.charCodeAt(0) + 127397)
  );
}

export default function SearchBar({ onSelectLocation }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const { recentSearches, removeRecentSearch, clearRecentSearches } = useWeatherStore();
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const timerRef = useRef(null);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await fetchGeocode(query);
        setResults(data.results ?? []);
      } catch { setResults([]); }
      finally { setLoading(false); }
    }, 300);
    return () => clearTimeout(timerRef.current);
  }, [query]);

  // Close on outside click
  useEffect(() => {
    function handle(e) {
      if (!containerRef.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  function selectResult(r) {
    setQuery('');
    setResults([]);
    setOpen(false);
    onSelectLocation({
      id: r.id ?? `${r.latitude},${r.longitude}`,
      city: r.name,
      state: r.admin1 ?? '',
      country: r.country ?? '',
      countryCode: r.country_code ?? '',
      latitude: r.latitude,
      longitude: r.longitude,
    });
  }

  function handleKey(e) {
    const items = query.trim() ? results : recentSearches;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlighted(h => Math.min(h + 1, items.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setHighlighted(h => Math.max(h - 1, 0)); }
    if (e.key === 'Enter') {
      if (highlighted >= 0 && highlighted < items.length) {
        if (query.trim()) selectResult(items[highlighted]);
        else { const r = recentSearches[highlighted]; onSelectLocation(r); setOpen(false); }
      }
    }
    if (e.key === 'Escape') setOpen(false);
  }

  const showRecent = open && !query.trim() && recentSearches.length > 0;
  const showResults = open && query.trim();

  return (
    <div ref={containerRef} className="relative w-full max-w-[420px]">
      <div className="relative flex items-center">
        <Search size={16} className="absolute left-3 text-gray-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); setHighlighted(-1); }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKey}
          placeholder="Search city..."
          className="w-full pl-9 pr-9 py-2 rounded-xl bg-white/10 dark:bg-black/30 backdrop-blur border border-white/20 dark:border-white/10 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
        />
        {loading && <Loader2 size={14} className="absolute right-3 animate-spin text-gray-400" />}
        {!loading && query && (
          <button onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus(); }} className="absolute right-3 text-gray-400 hover:text-gray-600 dark:hover:text-white">
            <X size={14} />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {(showRecent || (showResults)) && (
        <div className="absolute top-full mt-1 left-0 w-full bg-white dark:bg-[#2c2c2e] rounded-xl shadow-2xl border border-black/5 dark:border-white/10 overflow-hidden z-50 max-h-[320px] overflow-y-auto thin-scrollbar">
          {showRecent && (
            <div>
              <div className="flex items-center justify-between px-3 py-2 border-b border-black/5 dark:border-white/5">
                <span className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
                  <Clock size={12} /> Recent
                </span>
                <button onClick={clearRecentSearches} className="text-xs text-blue-500 hover:underline">Clear all</button>
              </div>
              {recentSearches.map((r, i) => (
                <div key={r.id} className={`flex items-center gap-2 px-3 py-2.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 ${highlighted === i ? 'bg-gray-50 dark:bg-white/5' : ''}`}
                  onClick={() => { onSelectLocation(r); setOpen(false); }}>
                  <Clock size={13} className="text-gray-400 flex-shrink-0" />
                  <span className="flex-1 text-sm text-gray-800 dark:text-gray-100 truncate">
                    {r.city}{r.state ? ` · ${r.state}` : ''} · {r.country}
                  </span>
                  <button e onClick={e => { e.stopPropagation(); removeRecentSearch(r.id); }} className="text-gray-400 hover:text-red-400 ml-1">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {showResults && (
            results.length === 0 && !loading ? (
              <div className="px-4 py-6 text-center text-sm text-gray-400">No locations found</div>
            ) : (
              results.map((r, i) => (
                <div key={r.id ?? i}
                  className={`flex items-center gap-2 px-3 py-2.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 ${highlighted === i ? 'bg-gray-50 dark:bg-white/5' : ''}`}
                  onClick={() => selectResult(r)}>
                  <span className="text-xl flex-shrink-0">{countryFlag(r.country_code)}</span>
                  <span className="flex-1 text-sm text-gray-800 dark:text-gray-100 truncate">
                    {highlightMatch(r.name, query)}
                    {r.admin1 && <span className="text-gray-400"> · {r.admin1}</span>}
                    {r.country && <span className="text-gray-400"> · {r.country}</span>}
                  </span>
                </div>
              ))
            )
          )}
        </div>
      )}
    </div>
  );
}
