export async function getCoordinates(city: string) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    city
  )}&count=1&language=en&format=json`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("Geocoding failed");
  const j = await r.json();
  if (!j.results || j.results.length === 0) return null;
  const { latitude, longitude, name, country } = j.results[0];
  return { latitude, longitude, name, country };
}

function formatDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function addDays(d: Date, days: number) {
  const n = new Date(d);
  n.setDate(n.getDate() + days);
  return n;
}

export async function getForecast(lat: number, lon: number) {
  // daily 10-day forecast (today + 9)
  const start = new Date();
  const end = addDays(start, 9);
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto&start_date=${formatDate(
    start
  )}&end_date=${formatDate(end)}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("Forecast fetch failed");
  const j = await r.json();

  const days = (j.daily?.time || []).map((date: string, i: number) => ({
    date,
    max: j.daily.temperature_2m_max[i],
    min: j.daily.temperature_2m_min[i],
    weathercode: j.daily.weathercode[i],
  }));

  const current = j.current_weather
    ? {
      temperature: j.current_weather.temperature,
      windspeed: j.current_weather.windspeed,
      weathercode: j.current_weather.weathercode,
    }
    : null;

  return { days, current };
}

export async function getHourlyForecast(lat: number, lon: number) {
  // Request hourly data for next 2 days to ensure we cover "today" in local timezone.
  const start = new Date();
  const end = addDays(start, 1); // today + tomorrow (we will filter to today's hours)
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,weathercode,windspeed_10m&timezone=auto&start_date=${formatDate(
    start
  )}&end_date=${formatDate(end)}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("Hourly forecast fetch failed");
  const j = await r.json();

  const times: string[] = j.hourly?.time || [];
  const temps: number[] = j.hourly?.temperature_2m || [];
  const codes: number[] = j.hourly?.weathercode || [];
  const winds: number[] = j.hourly?.windspeed_10m || [];

  const hourly = times.map((t: string, i: number) => ({
    time: t,
    temperature: temps[i],
    weathercode: codes[i],
    windspeed: winds[i],
  }));

  // return full hourly array (caller can filter to today's hours)
  return { hourly };
}

// Utilities to map Open-Meteo weather codes to text and simple icons.
export function weatherCodeToDescription(code: number) {
  if (code === 0) return "Clear";
  if (code === 1 || code === 2) return "Partly Cloudy";
  if (code === 3) return "Overcast";
  if (code >= 45 && code <= 48) return "Fog";
  if (code >= 51 && code <= 67) return "Drizzle / Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain showers";
  if (code >= 85 && code <= 86) return "Snow showers";
  if (code >= 95 && code <= 99) return "Thunderstorm";
  return "Unknown";
}

export function weatherCodeToIcon(code: number) {
  if (code === 0) return "☀️";
  if (code === 1 || code === 2) return "⛅";
  if (code === 3) return "☁️";
  if (code >= 45 && code <= 48) return "🌫️";
  if (code >= 51 && code <= 67) return "🌦️";
  if (code >= 71 && code <= 77) return "❄️";
  if (code >= 80 && code <= 82) return "🌧️";
  if (code >= 85 && code <= 86) return "🌨️";
  if (code >= 95 && code <= 99) return "⛈️";
  return "🌡️";
}


// ...existing code...
export async function getDayDetails(lat: number, lon: number, date: string) {
  // date should be "YYYY-MM-DD"
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto&start_date=${date}&end_date=${date}&hourly=temperature_2m,weathercode,windspeed_10m,relativehumidity_2m,precipitation&daily=weathercode,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum&current_weather=true`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("Day details fetch failed");
  const j = await r.json();

  const daily = j.daily || {};
  const summary = {
    date,
    max: daily.temperature_2m_max?.[0] ?? null,
    min: daily.temperature_2m_min?.[0] ?? null,
    weathercode: daily.weathercode?.[0] ?? null,
    sunrise: daily.sunrise?.[0] ?? null,
    sunset: daily.sunset?.[0] ?? null,
    precipitation_sum: daily.precipitation_sum?.[0] ?? null,
  };

  const times: string[] = j.hourly?.time || [];
  const temps: number[] = j.hourly?.temperature_2m || [];
  const codes: number[] = j.hourly?.weathercode || [];
  const winds: number[] = j.hourly?.windspeed_10m || [];
  const hums: number[] = j.hourly?.relativehumidity_2m || [];
  const precs: number[] = j.hourly?.precipitation || [];

  const hourly = times
    .map((t: string, i: number) => ({
      time: t,
      temperature: temps[i],
      weathercode: codes[i],
      windspeed: winds[i],
      humidity: hums[i],
      precipitation: precs[i],
    }))
    .filter((h) => h.time.startsWith(date)); // keep only requested date hours

  const current =
    j.current_weather && j.current_weather.time?.startsWith(date)
      ? {
        temperature: j.current_weather.temperature,
        windspeed: j.current_weather.windspeed,
        weathercode: j.current_weather.weathercode,
      }
      : null;

  return { summary, hourly, current };
}

export async function getAqi(lat: number, lon: number) {
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone&hourly=us_aqi&timezone=auto&forecast_days=7`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("AQI fetch failed");
  const j = await r.json();

  // Process hourly data to get daily max US AQI
  const dailyMap = new Map<string, number>();
  const times = j.hourly?.time || [];
  const aqis = j.hourly?.us_aqi || [];

  times.forEach((t: string, i: number) => {
    const date = t.slice(0, 10);
    const val = aqis[i];
    if (val !== null && val !== undefined) {
      const currentMax = dailyMap.get(date) || 0;
      if (val > currentMax) {
        dailyMap.set(date, val);
      }
    }
  });

  const daily = Array.from(dailyMap.entries()).map(([date, maxAqi]) => ({
    date,
    aqi: maxAqi
  })).sort((a, b) => a.date.localeCompare(b.date));

  return { current: j.current, daily };
}