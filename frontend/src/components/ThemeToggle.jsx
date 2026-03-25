import { Sun, Moon } from 'lucide-react';
import { useWeatherStore } from '../store/weatherStore';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useWeatherStore();
  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="p-2 rounded-full bg-white/10 hover:bg-white/20 dark:bg-black/20 dark:hover:bg-black/40 transition-all duration-200 flex items-center justify-center"
    >
      {theme === 'dark'
        ? <Sun size={18} className="text-yellow-300" />
        : <Moon size={18} className="text-blue-700" />
      }
    </button>
  );
}
