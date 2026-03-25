import { useEffect, useRef } from 'react';
import { useWeatherStore } from '../store/weatherStore';
import { getWeatherInfo } from '../utils/wmoCodeMap';
import { X } from 'lucide-react';

export default function SavedLocations({ onSelectLocation }) {
  const { bookmarks, removeBookmark, selectedLocation } = useWeatherStore();
  const dragItem = useRef(null);
  const dragOver = useRef(null);

  if (bookmarks.length === 0) {
    return (
      <div className="p-4 text-center">
        <p className="text-3xl mt-4 mb-2">⭐</p>
        <p className="text-sm text-secondary">No saved locations</p>
        <p className="text-xs text-secondary mt-1">Click the star on any location</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 p-2">
      {bookmarks.map((loc, i) => {
        const selected = selectedLocation?.id === loc.id;
        return (
          <div
            key={loc.id}
            draggable
            onDragStart={() => { dragItem.current = i; }}
            onDragEnter={() => { dragOver.current = i; }}
            onDragEnd={() => {
              const { reorderBookmarks } = useWeatherStore.getState();
              const copy = [...bookmarks];
              const dragged = copy.splice(dragItem.current, 1)[0];
              copy.splice(dragOver.current, 0, dragged);
              reorderBookmarks(copy);
              dragItem.current = null;
              dragOver.current = null;
            }}
            onClick={() => onSelectLocation(loc)}
            className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition-all hover:bg-black/5 dark:hover:bg-white/5 ${selected ? 'bg-blue-500/10 ring-1 ring-blue-500/20' : ''}`}
          >
            <span className="text-xl flex-shrink-0">{getWeatherInfo(0).emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-primary truncate">{loc.city}</p>
              <p className="text-xs text-secondary truncate">{loc.state ? `${loc.state}, ` : ''}{loc.country}</p>
            </div>
            <button onClick={e => { e.stopPropagation(); removeBookmark(loc.id); }}
              className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all flex-shrink-0">
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
