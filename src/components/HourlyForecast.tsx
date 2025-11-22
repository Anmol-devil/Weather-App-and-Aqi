import React from "react";
import { weatherCodeToDescription } from "../services/weather";
import WeatherIcon from "./WeatherIcon";

type Hour = {
  time: string; // ISO time string
  temperature: number;
  weathercode: number;
  windspeed: number;
};

export default function HourlyForecast({ hours }: { hours: Hour[] }) {
  if (!hours || hours.length === 0) return null;

  return (
    <div className="hourly-list" role="list" aria-label="Hourly forecast">
      {hours.map((h) => {
        const date = new Date(h.time);
        const hourLabel = date.toLocaleTimeString(undefined, { hour: "numeric" });
        const desc = weatherCodeToDescription(h.weathercode);
        return (
          <article key={h.time} className="hour-card" role="listitem" aria-label={`${h.time} ${desc}`}>
            <div className="hour-top">{hourLabel}</div>
            <div className="hour-icon" aria-hidden>
              <WeatherIcon code={h.weathercode} size={28} />
            </div>
            <div className="hour-temp">{Math.round(h.temperature)}°</div>
            <div className="hour-wind">{Math.round(h.windspeed)} km/h</div>
            <div className="hour-desc">{desc}</div>
          </article>
        );
      })}
    </div>
  );
}

