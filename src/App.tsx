// import React, { useEffect, useState } from "react";
// import CurrentWeather from "./components/CurrentWeather";
// import ForecastList from "./components/ForecastList";
// import { getCoordinates, getForecast } from "./services/weather";

// type ForecastData = {
//   days: Array<{
//     date: string;
//     max: number;
//     min: number;
//     weathercode: number;
//   }>;
//   current: {
//     temperature: number;
//     windspeed: number;
//     weathercode: number;
//   } | null;
//   locationName: string;
// };

// export default function App() {
//   const [query, setQuery] = useState("New York");
//   const [data, setData] = useState<ForecastData | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   async function fetchWeatherForCity(city: string) {
//     setLoading(true);
//     setError(null);
//     try {
//       const coords = await getCoordinates(city);
//       if (!coords) {
//         throw new Error("Location not found");
//       }
//       const forecast = await getForecast(coords.latitude, coords.longitude);
//       setData({
//         days: forecast.days,
//         current: forecast.current,
//         locationName: coords.name + (coords.country ? `, ${coords.country}` : ""),
//       });
//     } catch (err: any) {
//       setError(err.message || "Failed to load weather");
//       setData(null);
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     fetchWeatherForCity(query);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   async function useMyLocation() {
//     setError(null);
//     setLoading(true);
//     try {
//       const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
//         navigator.geolocation.getCurrentPosition(resolve, reject)
//       );
//       const lat = pos.coords.latitude;
//       const lon = pos.coords.longitude;
//       const forecast = await getForecast(lat, lon);
//       const coords = { name: "Your Location", country: "" };
//       setData({
//         days: forecast.days,
//         current: forecast.current,
//         locationName: coords.name,
//       });
//     } catch (err: any) {
//       setError(err.message || "Unable to get location");
//       setData(null);
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="app">
//       <header className="header">
//         <div className="brand">Weather 10-Day</div>
//         <div className="controls">
//           <input
//             aria-label="Search city"
//             value={query}
//             onChange={(e) => setQuery(e.target.value)}
//             onKeyDown={(e) => {
//               if (e.key === "Enter") fetchWeatherForCity(query);
//             }}
//             className="search"
//             placeholder="Search city, e.g. London"
//           />
//           <button className="btn" onClick={() => fetchWeatherForCity(query)}>
//             Search
//           </button>
//           <button className="btn ghost" onClick={useMyLocation}>
//             Use my location
//           </button>
//         </div>
//       </header>

//       <main className="main">
//         {loading && <div className="status">Loading…</div>}
//         {error && <div className="status error">{error}</div>}
//         {!loading && !error && data && (
//           <>
//             <div className="location">{data.locationName}</div>
//             <CurrentWeather current={data.current} />
//             <h3 className="section-title">10-Day Forecast</h3>
//             <ForecastList days={data.days} />
//           </>
//         )}
//       </main>

//       <footer className="footer">
//         Data from <a href="https://open-meteo.com">Open-Meteo</a>. Built with React + TypeScript.
//       </footer>
//     </div>
//   );
// }




import React, { useEffect, useState } from "react";
import CurrentWeather from "./components/CurrentWeather";
import ForecastList from "./components/ForecastList";
import HourlyForecast from "./components/HourlyForecast";
import { getCoordinates, getForecast, getHourlyForecast } from "./services/weather";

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
  const [locationName, setLocationName] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"hourly" | "daily">("hourly");

  async function fetchWeatherForCity(city: string) {
    setLoading(true);
    setError(null);
    try {
      const coords = await getCoordinates(city);
      if (!coords) {
        throw new Error("Location not found");
      }
      // fetch daily and hourly in parallel
      const [dailyRes, hourlyRes] = await Promise.all([getForecast(coords.latitude, coords.longitude), getHourlyForecast(coords.latitude, coords.longitude)]);
      setDays(dailyRes.days);
      setCurrent(dailyRes.current);
      setLocationName(coords.name + (coords.country ? `, ${coords.country}` : ""));
      // filter hourly to only today's hours (local date)
      const today = new Date().toISOString().slice(0, 10);
      const todaysHours = hourlyRes.hourly.filter((h) => h.time.startsWith(today));
      setHours(todaysHours);
      // default to hourly view
      setView("hourly");
    } catch (err: any) {
      setError(err.message || "Failed to load weather");
      setDays(null);
      setHours(null);
      setLocationName("");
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
      const [dailyRes, hourlyRes] = await Promise.all([getForecast(lat, lon), getHourlyForecast(lat, lon)]);
      setDays(dailyRes.days);
      setCurrent(dailyRes.current);
      const today = new Date().toISOString().slice(0, 10);
      const todaysHours = hourlyRes.hourly.filter((h) => h.time.startsWith(today));
      setHours(todaysHours);
      setLocationName("Your Location");
      setView("hourly");
    } catch (err: any) {
      setError(err.message || "Unable to get location");
      setDays(null);
      setHours(null);
      setLocationName("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand">Weather 10-Day</div>
        <div className="controls">
          <input
            aria-label="Search city"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") fetchWeatherForCity(query);
            }}
            className="search"
            placeholder="Search city, e.g. London"
          />
          <button className="btn" onClick={() => fetchWeatherForCity(query)}>
            Search
          </button>
          <button className="btn ghost" onClick={useMyLocation}>
            Use my location
          </button>
        </div>
      </header>

      <main className="main">
        {loading && <div className="status">Loading…</div>}
        {error && <div className="status error">{error}</div>}
        {!loading && !error && (days || hours) && (
          <>
            <div className="location">{locationName}</div>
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
            {view === "hourly" && (!hours || hours.length === 0) && <div className="status">No hourly data available for today.</div>}

            {view === "daily" && days && (
              <>
                <h3 className="section-title">10-Day Forecast</h3>
                <ForecastList days={days} />
              </>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        Data from <a href="https://open-meteo.com">Open-Meteo</a>. Built with React + TypeScript.
      </footer>
    </div>
  );
}