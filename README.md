# Weather App

A responsive, full-stack weather web application with real-time data, interactive maps, and AI-powered insights.

## Features
- **Real-Time Weather**: Current conditions, hourly strip, and 7-day forecast using Open-Meteo.
- **Dynamic Styling**: Hero card gradient dynamically changes based on temperature, condition, and time of day.
- **Smart Search**: Debounced geocoding search with recent search history and bookmarks.
- **Interactive Maps**: Leaflet map with 6 tile providers (Dark, Light, Satellite, Terrain, Topo, Standard).
- **AI Chat & Insights**: Google Gemini powered chatbot for personalized weather and clothing advice.
- **Visualizations**: Recharts-powered temperature trends and precipitation charts.
- **Air Quality**: Real-time AQI ring gauge and pollutant tiles.

## Tech Stack
| Frontend             | Backend              | APIs                     |
|----------------------|----------------------|--------------------------|
| React 18 / Vite      | Python 3.10          | Open-Meteo (Weather/AQI)|
| Tailwind CSS v4      | FastAPI              | Open-Meteo (Geocoding)  |
| Zustand (Persist)    | Uvicorn              | Google Gemini 1.5 Flash |
| Recharts             | Google GenerativeAI  | Leaflet / OpenStreetMap |
| React-Leaflet        | Pydantic             |                         |

## Folder Structure
```
weather-app/
├── backend/
│   ├── main.py
│   ├── routes/
│   │   ├── chat.py
│   │   └── suggestions.py
│   ├── utils/
│   │   ├── gemini.py
│   │   └── weather_context.py
│   ├── requirements.txt
│   └── .env
└── frontend/
    ├── src/
    │   ├── components/ (23 UI components)
    │   ├── store/
    │   │   └── weatherStore.js
    │   ├── utils/
    │   │   └── api.js, heroGradient.js, etc.
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    └── package.json
```

## Prerequisites
- Node.js 18+
- Python 3.10+
- Google Gemini API Key (free from [aistudio.google.com](https://aistudio.google.com/))

## Setup Instructions

### 1. Backend Setup
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Add your Gemini API Key in `backend/.env`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
4. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```
   *The backend will run on `http://localhost:8000`*

### 2. Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173`*

**Note:** Both servers must run simultaneously. The frontend calls the weather APIs directly, but relies on the FastAPI backend for the Gemini AI chatbot and insights features.

## License
MIT
