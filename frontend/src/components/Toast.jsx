import { useEffect } from 'react';
import { useWeatherStore } from '../store/weatherStore';
import { X } from 'lucide-react';

export default function Toast() {
  const { toast } = useWeatherStore();
  if (!toast) return null;

  const colors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-gray-800 dark:bg-gray-700',
  };

  return (
    <div className={`fixed bottom-24 right-4 z-[100] px-4 py-3 rounded-2xl shadow-xl text-white text-sm max-w-xs flex items-center gap-2 animate-slide-up ${colors[toast.type] ?? colors.info}`}>
      <span className="flex-1">{toast.message}</span>
    </div>
  );
}
