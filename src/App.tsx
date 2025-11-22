import React, { useEffect, useState } from "react";
import CurrentWeather from "./components/CurrentWeather";
import ForecastList from "./components/ForecastList";
import HourlyForecast from "./components/HourlyForecast";
import AqiView from "./components/AqiView";
import { getCoordinates, getForecast, getHourlyForecast, getDayDetails, getAqi } from "./services/weather";


type Day = {
  date: string;
  max: number;
  min: number;
  weathercode: number;
};

type Hour = {
  time: string;
  temperature: number;
  weathercode: number;
  windspeed: number;
};

export default function App() {
  const [query, setQuery] = useState("New York");
  const [days, setDays] = useState<Day[] | null>(null);
  const [current, setCurrent] = useState<{ temperature: number; windspeed: number; weathercode: number } | null>(null);
  const [hours, setHours] = useState<Hour[] | null>(null);
  const [aqiData, setAqiData] = useState<any | null>(null);
  const [locationName, setLocationName] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"hourly" | "daily">("hourly");
  const [mode, setMode] = useState<"weather" | "aqi">("weather");

  // theme state: 'dark' or 'light' (persisted)
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") return saved;
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    try {
      document.body.setAttribute("data-theme", theme);
      localStorage.setItem("theme", theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [dayDetails, setDayDetails] = useState<any | null>(null);

  async function fetchWeatherForCity(city: string) {
    setLoading(true);
    setError(null);
    try {
      const coordsRes = await getCoordinates(city);
      if (!coordsRes) throw new Error("Location not found");

      setCoords({ latitude: coordsRes.latitude, longitude: coordsRes.longitude });

      const [dailyRes, hourlyRes, aqiRes] = await Promise.all([
        getForecast(coordsRes.latitude, coordsRes.longitude),
        getHourlyForecast(coordsRes.latitude, coordsRes.longitude),
        getAqi(coordsRes.latitude, coordsRes.longitude),
      ]);

      setDays(dailyRes.days);
      setCurrent(dailyRes.current);
      setAqiData(aqiRes);
      setLocationName(coordsRes.name + (coordsRes.country ? `, ${coordsRes.country}` : ""));

      const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
      setHours(hourlyRes.hourly.filter((h) => h.time.startsWith(today)));

      setView("hourly");
    } catch (err: any) {
      setError(err.message || "Failed to load weather");
      setDays(null);
      setHours(null);
      setAqiData(null);
      setLocationName("");
      setCoords(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWeatherForCity(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function useMyLocation() {
    setError(null);
    setLoading(true);
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject)
      );
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      setCoords({ latitude: lat, longitude: lon });

      const [dailyRes, hourlyRes, aqiRes] = await Promise.all([
        getForecast(lat, lon),
        getHourlyForecast(lat, lon),
        getAqi(lat, lon)
      ]);
      setDays(dailyRes.days);
      setCurrent(dailyRes.current);
      setAqiData(aqiRes);

      const today = new Date().toLocaleDateString("en-CA");
      setHours(hourlyRes.hourly.filter((h) => h.time.startsWith(today)));

      setLocationName("Your Location");
      setView("hourly");
    } catch (err: any) {
      setError(err.message || "Unable to get location");
      setDays(null);
      setHours(null);
      setAqiData(null);
      setLocationName("");
      setCoords(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleDayClick(date: string) {
    if (!coords) {
      setError("Coordinates missing for details");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const details = await getDayDetails(coords.latitude, coords.longitude, date);
      setDayDetails(details);
    } catch (err: any) {
      setError(err.message || "Failed to load day details");
      setDayDetails(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          <div className="brand">Weather 10-Day</div>
          <div className="mode-toggle">
            <button
              className={`mode-btn ${mode === "weather" ? "active" : ""}`}
              onClick={() => setMode("weather")}
            >
              Weather
            </button>
            <button
              className={`mode-btn ${mode === "aqi" ? "active" : ""}`}
              onClick={() => setMode("aqi")}
            >
              AQI
            </button>
          </div>
        </div>
        <div className="controls">
          <input
            aria-label="Search city"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchWeatherForCity(query)}
            className="search"
            placeholder="Search city, e.g. London"
          />
          <button className="btn" onClick={() => fetchWeatherForCity(query)}>Search</button>
          <button className="btn ghost" onClick={useMyLocation}>Use my location</button>
          <button
            className="btn ghost"
            onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            aria-pressed={theme === "light"}
            title="Toggle theme"
            style={{ marginLeft: 6 }}
          >
            {theme === "light" ? "Light" : "Dark"}
          </button>
        </div>
      </header>

      <main className="main">
        {loading && <div className="status">Loading…</div>}
        {error && <div className="status error">{error}</div>}
        {!loading && !error && (days || hours) && (
          <>
            <div className="location">{locationName}</div>

            {mode === "weather" && (
              <>
                <CurrentWeather current={current} />

                <div style={{ display: "flex", gap: 8, marginTop: 8, marginBottom: 6 }}>
                  <button
                    className={`btn ${view === "hourly" ? "" : "ghost"}`}
                    onClick={() => setView("hourly")}
                    aria-pressed={view === "hourly"}
                  >
                    Today (Hourly)
                  </button>
                  <button
                    className={`btn ${view === "daily" ? "" : "ghost"}`}
                    onClick={() => setView("daily")}
                    aria-pressed={view === "daily"}
                  >
                    10-Day
                  </button>
                </div>

                {view === "hourly" && hours && hours.length > 0 && <HourlyForecast hours={hours} />}
                {view === "hourly" && (!hours || hours.length === 0) && (
                  <div className="status">No hourly data available for today.</div>
                )}

                {view === "daily" && days && (
                  <>
                    <h3 className="section-title">10-Day Forecast</h3>
                    <ForecastList days={days} onDayClick={handleDayClick} />
                  </>
                )}
              </>
            )}

            {mode === "aqi" && aqiData && (
              <AqiView data={aqiData} />
            )}
          </>
        )}
      </main>

      <footer className="footer">
        Data from <a href="https://open-meteo.com">Open-Meteo</a>. Built with React + TypeScript.
      </footer>

      {dayDetails && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(2,6,23,0.6)",
            zIndex: 2000,
            padding: 20,
          }}
          onClick={() => setDayDetails(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(900px, 96%)",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "var(--card)",
              padding: 20,
              borderRadius: 12,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <h3 style={{ margin: 0 }}>Details — {dayDetails.summary?.date}</h3>
              <button className="btn ghost" onClick={() => setDayDetails(null)}>Close</button>
            </div>

            <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <div><strong>Max</strong>: {dayDetails.summary?.max ?? "—"}°</div>
                <div><strong>Min</strong>: {dayDetails.summary?.min ?? "—"}°</div>
                <div><strong>Precipitation</strong>: {dayDetails.summary?.precipitation_sum ?? "—"} mm</div>
              </div>
              <div>
                <div><strong>Sunrise</strong>: {dayDetails.summary?.sunrise ?? "—"}</div>
                <div><strong>Sunset</strong>: {dayDetails.summary?.sunset ?? "—"}</div>
              </div>
            </div>

            <h4 style={{ marginTop: 16 }}>Hourly</h4>
            {dayDetails.hourly && dayDetails.hourly.length > 0 ? (
              <HourlyForecast hours={dayDetails.hourly} />
            ) : (
              <div className="status">No hourly data for this day.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}





