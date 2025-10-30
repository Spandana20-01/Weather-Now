// index.html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Weather Now</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

// tailwind.config.js
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        skyLight: "#E0F2FE",
        skyMain: "#38BDF8",
        skyDark: "#0284C7",
        textDark: "#1E293B",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        smooth: "0 4px 10px rgba(0,0,0,0.1)",
      },
    },
  },
  plugins: [],
};

// src/index.css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  @apply bg-gradient-to-b from-skyLight to-white text-textDark font-sans;
}

// src/utils/api.js
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

export async function getCoordinates(cityName) {
  const response = await fetch(`${GEOCODING_URL}?name=${encodeURIComponent(cityName)}`);
  if (!response.ok) throw new Error("Failed to fetch location data");

  const data = await response.json();
  if (!data.results || data.results.length === 0) throw new Error("City not found");

  const { latitude, longitude, name, country } = data.results[0];
  return { latitude, longitude, name, country };
}

export async function getWeather(latitude, longitude) {
  const url = `${WEATHER_URL}?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch weather data");
  const data = await response.json();
  return data.current_weather;
}

// src/components/SearchBar.jsx
import { useState } from "react";

export default function SearchBar({ onSearch }) {
  const [input, setInput] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) onSearch(input.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full sm:w-80 mx-auto mb-4">
      <input
        type="text"
        placeholder="Enter city name..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="flex-1 border border-skyMain rounded-l-lg p-2 focus:outline-none focus:ring-2 focus:ring-skyMain"
      />
      <button
        type="submit"
        className="bg-skyMain text-white px-4 rounded-r-lg hover:bg-skyDark transition-colors"
      >
        Search
      </button>
    </form>
  );
}

// src/components/ErrorMessage.jsx
export default function ErrorMessage({ message }) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-md mt-4 text-center">
      ⚠️ {message}
    </div>
  );
}

// src/components/Loader.jsx
export default function Loader() {
  return (
    <div className="text-skyMain font-semibold mt-4 animate-pulse">
      Fetching latest weather data...
    </div>
  );
}

// src/components/WeatherIcon.jsx
const icons = {
  0: "☀️",
  1: "🌤️",
  2: "⛅",
  3: "☁️",
  45: "🌫️",
  61: "🌦️",
  71: "🌨️",
  95: "⛈️",
};

export default function WeatherIcon({ code }) {
  return <div className="text-6xl mb-2">{icons[code] || "🌈"}</div>;
}

// src/components/WeatherDisplay.jsx
import WeatherIcon from "./WeatherIcon";

export default function WeatherDisplay({ weather }) {
  return (
    <div className="bg-skyLight rounded-2xl shadow-smooth p-6 text-center mt-4 max-w-sm mx-auto">
      <h2 className="text-xl font-semibold mb-2">
        {weather.name}, {weather.country}
      </h2>
      <WeatherIcon code={weather.weathercode} />
      <p className="text-5xl font-bold text-skyDark mb-2">
        {weather.temperature}°C
      </p>
      <p className="text-gray-700">💨 {weather.windspeed} km/h</p>
      <p className="text-gray-700">🕒 {new Date(weather.time).toLocaleTimeString()}</p>
    </div>
  );
}

// src/App.jsx
import { useState } from "react";
import SearchBar from "./components/SearchBar";
import WeatherDisplay from "./components/WeatherDisplay";
import ErrorMessage from "./components/ErrorMessage";
import Loader from "./components/Loader";
import { getCoordinates, getWeather } from "./utils/api";

export default function App() {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSearch = async (cityName) => {
    setWeather(null);
    setError("");
    setLoading(true);

    try {
      const { latitude, longitude, name, country } = await getCoordinates(cityName);
      const currentWeather = await getWeather(latitude, longitude);
      setWeather({ ...currentWeather, name, country });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-6">
      <div className="bg-white shadow-smooth rounded-2xl p-8 w-full max-w-md mt-6">
        <h1 className="text-4xl font-extrabold text-skyDark mb-6 text-center">
          🌤️ Weather Now
        </h1>
        <SearchBar onSearch={handleSearch} />
        {loading && <Loader />}
        {error && <ErrorMessage message={error} />}
        {weather && <WeatherDisplay weather={weather} />}
      </div>
    </div>
  );
}

// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
