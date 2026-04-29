import { useEffect, useState } from 'react';
import { Menu, MessageCircle, Map as MapIcon, RefreshCw } from 'lucide-react';
import { useWeatherStore } from './store/weatherStore';
import { fetchWeather, fetchAirQuality, checkBackendHealth } from './utils/api';

import ThemeToggle from './components/ThemeToggle';
import SearchBar from './components/SearchBar';
import HeroCard from './components/HeroCard';
import HourlyForecast from './components/HourlyForecast';
import DailyForecast from './components/DailyForecast';
import WindCompass from './components/WindCompass';
import UVIndex from './components/UVIndex';
import HumidityCard from './components/HumidityCard';
import SunriseSunset from './components/SunriseSunset';
import AirQuality from './components/AirQuality';
import WeatherMap from './components/WeatherMap';
import AlertBanner from './components/AlertBanner';
import WhatToWear from './components/WhatToWear';
import SavedLocations from './components/SavedLocations';
import RecentSearches from './components/RecentSearches';
import SkeletonLoader from './components/SkeletonLoader';
import AIChatDrawer from './components/AIChatDrawer';
import AIInsightsPanel from './components/AIInsightsPanel';
import Toast from './components/Toast';
import WeatherComparison from './components/WeatherComparison';
import OfflineBanner from './components/OfflineBanner';
import MobileDrawer from './components/MobileDrawer';

export default function App() {
  const {
    selectedLocation, setSelectedLocation, lastLocation, setLastLocation,
    setWeatherData, setAirQuality,
    weatherLoading, setWeatherLoading,
    weatherError, setWeatherError,
    comparisonLocation, clearComparison,
    addRecentSearch, recentSearches, clearRecentSearches, temperatureUnit, toggleUnit
  } = useWeatherStore();

  const [chatOpen, setChatOpen] = useState(false);
  const [leftDrawer, setLeftDrawer] = useState(false);
  const [rightDrawer, setRightDrawer] = useState(false);
  const [comparing, setComparing] = useState(false);

  async function loadLocation(loc) {
    if (!loc) return;
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const [w, a] = await Promise.all([
        fetchWeather(loc.latitude, loc.longitude),
        fetchAirQuality(loc.latitude, loc.longitude),
      ]);
      setWeatherData(w);
      setAirQuality(a);
      setSelectedLocation(loc);
      setLastLocation(loc);
      addRecentSearch(loc);
    } catch (e) {
      setWeatherError(e.message);
    } finally {
      setWeatherLoading(false);
    }
  }

  // Initial load
  useEffect(() => {
    if (selectedLocation) return;
    if (lastLocation) {
      loadLocation(lastLocation);
      return;
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async pos => {
          try {
            const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${pos.coords.latitude},${pos.coords.longitude}&count=1`);
            const data = await res.json();
            const r = data.results?.[0];
            if (r) {
              loadLocation({
                id: r.id ?? `${r.latitude},${r.longitude}`,
                city: r.name,
                state: r.admin1 ?? '',
                country: r.country ?? '',
                latitude: r.latitude,
                longitude: r.longitude,
              });
            } else {
              loadLocation({ id: 'dummy', city: 'Unknown Location', latitude: pos.coords.latitude, longitude: pos.coords.longitude });
            }
          } catch {
            // fallback to default
            loadLocation({ id: 'default', city: 'London', country: 'United Kingdom', latitude: 51.5085, longitude: -0.1257 });
          }
        },
        () => {
          // fallback
          loadLocation({ id: 'default', city: 'London', country: 'United Kingdom', latitude: 51.5085, longitude: -0.1257 });
        }
      );
    }
  }, []);

  return (
    <div className="min-h-screen bg-page flex flex-col font-sans relative pb-20 md:pb-6">
      <OfflineBanner />
      <Toast />

      {/* Navbar */}
      <nav className="sticky top-0 z-30 bg-page/80 backdrop-blur-md border-b border-black/5 dark:border-white/5 py-3 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 -ml-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5" onClick={() => setLeftDrawer(true)}>
              <Menu size={20} className="text-primary" />
            </button>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent flex items-center gap-1.5 hidden sm:flex">
              <span className="text-2xl pt-0.5">☁️</span> Weather App
            </h1>
          </div>

          <div className="flex-1 flex justify-center max-w-[420px]">
            <SearchBar onSelectLocation={loadLocation} />
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => setComparing(!comparing)} className="hidden sm:block text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 transition-all">
              Compare
            </button>
            <ThemeToggle />
            <button className="lg:hidden p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5" onClick={() => setRightDrawer(true)}>
              <MessageCircle size={20} className="text-primary" />
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 w-full max-w-[1440px] mx-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-[1fr_280px] lg:grid-cols-[260px_1fr_300px] gap-6 xl:gap-8">

        {/* Left Sidebar (Desktop only) */}
        <aside className="hidden lg:flex flex-col gap-6 sticky top-24 self-start">
          <div className="card p-3 flex-1 flex flex-col gap-4">
            <div>
              <h3 className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2 px-2 pt-1">Saved Locations</h3>
              <SavedLocations onSelectLocation={loadLocation} />
            </div>
            <div className="border-t border-black/5 dark:border-white/5 pt-2">
              <div className="flex items-center justify-between mb-2 px-2 pt-1">
                <h3 className="text-xs font-semibold text-secondary uppercase tracking-wider">Recent Searches</h3>
                {recentSearches?.length > 0 && (
                  <button onClick={() => clearRecentSearches()} className="text-[10px] text-red-500/70 hover:text-red-500 uppercase tracking-widest font-bold">Clear</button>
                )}
              </div>
              <RecentSearches onSelectLocation={loadLocation} />
            </div>
          </div>
        </aside>

        {/* Center Main Column */}
        <section className="flex flex-col gap-6 w-full min-w-0">
          {weatherError ? (
            <div className="card p-8 flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center text-3xl">⚠️</div>
              <div>
                <h2 className="text-lg font-bold text-primary">Unable to load weather</h2>
                <p className="text-sm text-secondary mt-1">{weatherError}</p>
              </div>
              <button onClick={() => loadLocation(selectedLocation)} className="px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 transition-all flex items-center gap-2">
                <RefreshCw size={14} /> Try Again
              </button>
            </div>
          ) : weatherLoading ? (
            <>
              <div className="h-[220px] rounded-3xl bg-gray-200 dark:bg-white/5 animate-pulse" />
              <SkeletonLoader rows={5} />
            </>
          ) : (
            <>
              <HeroCard onToggleUnit={toggleUnit} />
              
              {comparing && (
                <WeatherComparison onClose={() => { setComparing(false); clearComparison(); }} />
              )}
              
              <HourlyForecast />
              
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <DailyForecast />
                <div className="flex flex-col gap-6">
                  <AirQuality />
                  <SunriseSunset />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 lg:gap-6">
                <WindCompass />
                <HumidityCard />
                <UVIndex />
              </div>

              <WeatherMap onMapClick={(lat, lon) => loadLocation({ latitude: lat, longitude: lon, id: `map-${lat}-${lon}`, city: 'Selected Pin' })} />
            </>
          )}
        </section>

        {/* Right Panel (Tablet + Desktop) */}
        <aside className="hidden md:flex flex-col gap-6 sticky top-24 self-start">
          <AlertBanner />
          <WhatToWear />
          <AIInsightsPanel />
        </aside>

      </main>

      {/* Floating Chat Button */}
      <button
        onClick={() => setChatOpen(prev => !prev)}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-xl shadow-blue-500/30 flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-all chat-pulse"
      >
        <MessageCircle size={26} />
      </button>

      {/* Drawers */}
      <AIChatDrawer open={chatOpen} onClose={() => setChatOpen(false)} />
      
      <MobileDrawer open={leftDrawer} onClose={() => setLeftDrawer(false)} title="Locations" side="left">
        <div className="p-4 flex flex-col gap-6">
          <div>
            <h3 className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2 px-1">Saved</h3>
            <SavedLocations onSelectLocation={loc => { loadLocation(loc); setLeftDrawer(false); }} />
          </div>
          <div className="border-t border-black/5 dark:border-white/5 pt-4">
             <div className="flex items-center justify-between mb-2 px-1">
                <h3 className="text-xs font-semibold text-secondary uppercase tracking-wider">Recent</h3>
                {recentSearches?.length > 0 && (
                  <button onClick={() => clearRecentSearches()} className="text-[10px] text-red-500/70 hover:text-red-500 uppercase tracking-widest font-bold">Clear</button>
                )}
              </div>
            <RecentSearches onSelectLocation={loc => { loadLocation(loc); setLeftDrawer(false); }} />
          </div>
        </div>
      </MobileDrawer>

      <MobileDrawer open={rightDrawer} onClose={() => setRightDrawer(false)} title="Insights & Alerts" side="right">
        <div className="p-4 flex flex-col gap-6">
          <AlertBanner />
          <WhatToWear />
          <AIInsightsPanel />
        </div>
      </MobileDrawer>

    </div>
  );
}
