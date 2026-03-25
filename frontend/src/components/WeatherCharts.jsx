import { useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { useWeatherStore } from '../store/weatherStore';

function CustomTooltip({ active, payload, label, suffix }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-[#2c2c2e] border border-black/5 dark:border-white/8 rounded-xl px-3 py-2 shadow-lg text-xs text-primary">
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {p.value?.toFixed(1)}{suffix}</p>
      ))}
    </div>
  );
}

export function PrecipitationChart() {
  const { dailyForecast } = useWeatherStore();
  if (!dailyForecast?.time) return null;

  const data = dailyForecast.time.map((d, i) => ({
    day: new Date(d).toLocaleDateString('en', { weekday: 'short' }),
    mm: dailyForecast.precipitation_sum?.[i] ?? 0,
  }));

  return (
    <div className="card p-4">
      <h3 className="text-sm font-semibold text-secondary uppercase tracking-wide mb-3">Precipitation (7-day)</h3>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-white/5" />
          <XAxis dataKey="day" tick={{ fontSize: 11 }} className="text-secondary" />
          <YAxis tick={{ fontSize: 11 }} className="text-secondary" />
          <Tooltip content={<CustomTooltip suffix=" mm" />} />
          <Bar dataKey="mm" name="Precipitation" fill="#60a5fa" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TemperatureChart() {
  const { hourlyForecast } = useWeatherStore();
  if (!hourlyForecast?.time) return null;

  const now = new Date().getHours();
  const startIdx = hourlyForecast.time.findIndex(t => new Date(t).getHours() >= now);
  const idx = startIdx >= 0 ? startIdx : 0;

  const data = hourlyForecast.time.slice(idx, idx + 24).map((t, i) => ({
    hour: new Date(t).getHours() + ':00',
    Temp: hourlyForecast.temperature_2m?.[idx + i],
    'Feels Like': hourlyForecast.apparent_temperature?.[idx + i],
  }));

  return (
    <div className="card p-4">
      <h3 className="text-sm font-semibold text-secondary uppercase tracking-wide mb-3">Temperature Trend (24h)</h3>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-white/5" />
          <XAxis dataKey="hour" tick={{ fontSize: 10 }} interval={3} className="text-secondary" />
          <YAxis tick={{ fontSize: 11 }} className="text-secondary" />
          <Tooltip content={<CustomTooltip suffix="°" />} />
          <Line type="monotone" dataKey="Temp" stroke="#f97316" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="Feels Like" stroke="#60a5fa" strokeWidth={2} dot={false} strokeDasharray="4 2" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
