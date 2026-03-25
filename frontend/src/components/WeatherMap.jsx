import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useWeatherStore } from '../store/weatherStore';

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const pulsingIcon = L.divIcon({
  className: '',
  html: `<div style="width:16px;height:16px;border-radius:50%;background:#3b82f6;border:3px solid white;box-shadow:0 0 0 0 rgba(59,130,246,0.7);animation:pulse-ring 2s infinite;"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const TILES = {
  Standard: { url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '© OpenStreetMap contributors' },
  Dark:     { url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', attribution: '© CartoDB' },
  Light:    { url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', attribution: '© CartoDB' },
  Terrain:  { url: 'https://tiles.stadiamaps.com/tiles/stamen_terrain/{z}/{x}/{y}{r}.png', attribution: '© Stadia Maps' },
  Satellite:{ url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attribution: '© Esri' },
  Topo:     { url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', attribution: '© OpenTopoMap' },
};

const OVERLAYS = ['Temperature', 'Precipitation', 'Wind', 'Cloud Cover'];

function FlyTo({ lat, lon }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lon) map.flyTo([lat, lon], 11, { animate: true, duration: 1.2 });
  }, [lat, lon]);
  return null;
}

function MapClickHandler({ onMapClick }) {
  useMapEvents({ click: e => onMapClick(e.latlng.lat, e.latlng.lng) });
  return null;
}

export default function WeatherMap({ onMapClick }) {
  const { selectedLocation, theme, mapType, setMapType } = useWeatherStore();
  const [overlay, setOverlay] = useState('Temperature');

  const defaultTile = mapType ?? (theme === 'dark' ? 'Dark' : 'Light');
  const activeTile = TILES[defaultTile] ?? TILES[theme === 'dark' ? 'Dark' : 'Light'];

  const lat = selectedLocation?.latitude ?? 20;
  const lon = selectedLocation?.longitude ?? 0;

  return (
    <div className="card overflow-hidden">
      <div className="relative" style={{ height: 340 }}>
        <MapContainer
          center={[lat, lon]}
          zoom={11}
          scrollWheelZoom={true}
          doubleClickZoom={true}
          style={{ height: '100%', width: '100%', background: theme === 'dark' ? '#1a1a2e' : '#f0f0f0' }}
        >
          <TileLayer url={activeTile.url} attribution={activeTile.attribution} />
          <FlyTo lat={lat} lon={lon} />
          <MapClickHandler onMapClick={onMapClick} />
          {selectedLocation && <Marker position={[lat, lon]} icon={pulsingIcon} />}
        </MapContainer>

        {/* Tile type switcher — top left */}
        <div className="absolute top-2 left-2 z-[400] flex flex-wrap gap-1 max-w-[160px]">
          {Object.keys(TILES).map(t => (
            <button key={t} onClick={() => setMapType(t)}
              className={`px-2 py-1 rounded-lg text-xs font-medium shadow-sm backdrop-blur transition-all border ${
                (mapType ?? (theme === 'dark' ? 'Dark' : 'Light')) === t
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white/80 dark:bg-black/60 text-gray-700 dark:text-gray-200 border-white/60 dark:border-white/10 hover:bg-white dark:hover:bg-black/80'
              }`}>
              {t}
            </button>
          ))}
        </div>

        {/* Weather overlay — top right */}
        <div className="absolute top-2 right-2 z-[400] flex flex-wrap gap-1 max-w-[120px] justify-end">
          {OVERLAYS.map(o => (
            <button key={o} onClick={() => setOverlay(o)}
              className={`px-2 py-1 rounded-lg text-xs font-medium shadow-sm backdrop-blur transition-all border ${
                overlay === o
                  ? 'bg-green-500 text-white border-green-500'
                  : 'bg-white/80 dark:bg-black/60 text-gray-700 dark:text-gray-200 border-white/60 dark:border-white/10 hover:bg-white dark:hover:bg-black/80'
              }`}>
              {o}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
