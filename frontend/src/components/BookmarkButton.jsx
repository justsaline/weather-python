import { Star } from 'lucide-react';
import { useWeatherStore } from '../store/weatherStore';

export default function BookmarkButton() {
  const { selectedLocation, bookmarks, addBookmark, removeBookmark, isBookmarked, showToast } = useWeatherStore();
  if (!selectedLocation) return null;
  const bookmarked = isBookmarked(selectedLocation.id);

  function toggle() {
    if (bookmarked) {
      removeBookmark(selectedLocation.id);
      showToast(`${selectedLocation.city} removed from bookmarks`, 'info');
    } else {
      const ok = addBookmark(selectedLocation);
      if (ok) showToast(`${selectedLocation.city} saved to bookmarks ★`, 'success');
      else showToast('Maximum 10 locations reached', 'error');
    }
  }

  return (
    <button onClick={toggle} aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark this location'}
      className="p-2 rounded-full bg-white/10 hover:bg-white/25 transition-all duration-200 flex-shrink-0">
      <Star size={20} fill={bookmarked ? '#fbbf24' : 'none'} className={bookmarked ? 'text-yellow-400' : 'text-white/70'} />
    </button>
  );
}
