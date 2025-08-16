import React from "react";
import { weatherCodeToDescription, weatherCodeToIcon } from "../services/weather";

type Props = {
  current: {
    temperature: number;
    windspeed: number;
    weathercode: number;
  } | null;
};

export default function CurrentWeather({ current }: Props) {
  if (!current) return null;
  const desc = weatherCodeToDescription(current.weathercode);
  const icon = weatherCodeToIcon(current.weathercode);

  return (
    <div className="current-card">
      <div className="current-left">
        <div className="big-temp">{Math.round(current.temperature)}°</div>
        <div className="desc">{desc}</div>
        <div className="meta">Wind: {Math.round(current.windspeed)} km/h</div>
      </div>
      <div className="current-icon" aria-hidden>
        <div className="icon">{icon}</div>
      </div>
    </div>
  );
}