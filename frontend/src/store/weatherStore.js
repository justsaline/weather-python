import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useWeatherStore = create(
  persist(
    (set, get) => ({
      // Location
      selectedLocation: null,
      setSelectedLocation: (loc) => set({ selectedLocation: loc }),

      // Weather data
      currentWeather: null,
      hourlyForecast: null,
      dailyForecast: null,
      airQuality: null,
      setWeatherData: (data) => set({ currentWeather: data.current, hourlyForecast: data.hourly, dailyForecast: data.daily }),
      setAirQuality: (data) => set({ airQuality: data }),
      weatherLoading: false,
      weatherError: null,
      setWeatherLoading: (v) => set({ weatherLoading: v }),
      setWeatherError: (e) => set({ weatherError: e }),

      // Theme
      theme: typeof window !== 'undefined'
        ? (localStorage.getItem('weatherapp-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
        : 'dark',
      setTheme: (t) => {
        set({ theme: t });
        document.documentElement.classList.toggle('dark', t === 'dark');
      },
      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        get().setTheme(next);
      },

      // Bookmarks
      bookmarks: [],
      addBookmark: (loc) => {
        const { bookmarks } = get();
        if (bookmarks.length >= 10) return false;
        if (!bookmarks.find(b => b.id === loc.id)) {
          set({ bookmarks: [...bookmarks, loc] });
        }
        return true;
      },
      removeBookmark: (id) => set({ bookmarks: get().bookmarks.filter(b => b.id !== id) }),
      reorderBookmarks: (newOrder) => set({ bookmarks: newOrder }),
      isBookmarked: (id) => get().bookmarks.some(b => b.id === id),

      // Recent searches
      recentSearches: [],
      addRecentSearch: (loc) => {
        const existing = get().recentSearches.filter(r => r.id !== loc.id);
        set({ recentSearches: [loc, ...existing].slice(0, 8) });
      },
      removeRecentSearch: (id) => set({ recentSearches: get().recentSearches.filter(r => r.id !== id) }),
      clearRecentSearches: () => set({ recentSearches: [] }),

      // Map
      mapType: null, // null means auto based on theme
      setMapType: (t) => set({ mapType: t }),

      // Comparison location
      comparisonLocation: null,
      comparisonWeather: null,
      setComparisonLocation: (loc) => set({ comparisonLocation: loc }),
      setComparisonWeather: (data) => set({ comparisonWeather: data }),
      clearComparison: () => set({ comparisonLocation: null, comparisonWeather: null }),

      // Chat history
      chatHistory: [],
      addChatMessage: (msg) => set({ chatHistory: [...get().chatHistory, msg].slice(-50) }),
      clearChatHistory: () => set({ chatHistory: [] }),

      // AI suggestions
      aiSuggestions: [],
      setAiSuggestions: (s) => set({ aiSuggestions: s }),
      suggestionsLoading: false,
      setSuggestionsLoading: (v) => set({ suggestionsLoading: v }),

      // Toast
      toast: null,
      showToast: (message, type = 'info') => {
        set({ toast: { message, type, id: Date.now() } });
        setTimeout(() => set({ toast: null }), 3000);
      },

      // Temperature unit
      temperatureUnit: 'C',
      toggleUnit: () => set({ temperatureUnit: get().temperatureUnit === 'C' ? 'F' : 'C' }),

      // Last location
      lastLocation: null,
      setLastLocation: (loc) => set({ lastLocation: loc }),

      // Weather context builder (for AI)
      buildWeatherContext: () => {
        const { selectedLocation, currentWeather, dailyForecast, airQuality } = get();
        if (!currentWeather || !selectedLocation) return {};
        const days = dailyForecast?.time?.map((d, i) => ({
          dayName: new Date(d).toLocaleDateString('en', { weekday: 'long' }),
          condition: dailyForecast.weather_code?.[i] ?? 0,
          maxTemp: dailyForecast.temperature_2m_max?.[i] ?? '--',
          minTemp: dailyForecast.temperature_2m_min?.[i] ?? '--',
          precipProb: dailyForecast.precipitation_probability_max?.[i] ?? 0,
        })) ?? [];
        return {
          location: {
            city: selectedLocation.city,
            state: selectedLocation.state,
            country: selectedLocation.country,
          },
          current: {
            temperature: currentWeather.temperature_2m,
            feelsLike: currentWeather.apparent_temperature,
            condition: currentWeather.weather_code,
            humidity: currentWeather.relative_humidity_2m,
            windSpeed: currentWeather.wind_speed_10m,
            windDirection: currentWeather.wind_direction_10m,
            uvIndex: currentWeather.uv_index,
            visibility: currentWeather.visibility ? currentWeather.visibility / 1000 : null,
            pressure: currentWeather.surface_pressure,
            cloudCover: currentWeather.cloud_cover,
            sunrise: dailyForecast?.sunrise?.[0],
            sunset: dailyForecast?.sunset?.[0],
          },
          airQuality: {
            usAqi: airQuality?.current?.us_aqi,
            pm25: airQuality?.current?.pm2_5,
            pm10: airQuality?.current?.pm10,
            no2: airQuality?.current?.nitrogen_dioxide,
            o3: airQuality?.current?.ozone,
          },
          daily: days,
        };
      },
    }),
    {
      name: 'weatherapp-store',
      partialize: (state) => ({
        bookmarks: state.bookmarks,
        recentSearches: state.recentSearches,
        theme: state.theme,
        mapType: state.mapType,
        lastLocation: state.lastLocation,
        temperatureUnit: state.temperatureUnit,
      }),
    }
  )
);
