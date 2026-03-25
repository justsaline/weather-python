import { useWeatherStore } from '../store/weatherStore';
import { History, X } from 'lucide-react';

export default function RecentSearches({ onSelectLocation }) {
  const { recentSearches, removeRecentSearch, selectedLocation } = useWeatherStore();

  if (recentSearches.length === 0) return null;

  return (
    <div className="flex flex-col gap-1 p-2">
      {recentSearches.map((loc) => {
        const selected = selectedLocation?.id === loc.id;
        return (
          <div
            key={loc.id}
            onClick={() => onSelectLocation(loc)}
            className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition-all hover:bg-black/5 dark:hover:bg-white/5 ${selected ? 'bg-blue-500/10 ring-1 ring-blue-500/20' : ''}`}
          >
            <History size={16} className="text-secondary flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-primary truncate">{loc.city}</p>
              <p className="text-xs text-secondary truncate">{loc.state ? `${loc.state}, ` : ''}{loc.country}</p>
            </div>
            <button onClick={e => { e.stopPropagation(); removeRecentSearch(loc.id); }}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all flex-shrink-0">
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
