// import React from "react";
// import { weatherCodeToIcon, weatherCodeToDescription } from "../services/weather";

// type Day = {
//   date: string;
//   max: number;
//   min: number;
//   weathercode: number;
// };

// export default function ForecastList({ days }: { days: Day[] }) {
//   return (
//     <div className="forecast-list" role="list">
//       {days.map((d) => {
//         const weekday = new Date(d.date).toLocaleDateString(undefined, { weekday: "short" });
//         const icon = weatherCodeToIcon(d.weathercode);
//         const desc = weatherCodeToDescription(d.weathercode);
//         return (
//           <article key={d.date} className="day-card" role="listitem" aria-label={`${d.date} ${desc}`}>
//             <div className="day-top">
//               <div className="day-week">{weekday}</div>
//               <div className="day-date">{new Date(d.date).toLocaleDateString()}</div>
//             </div>
//             <div className="day-icon">{icon}</div>
//             <div className="day-desc">{desc}</div>
//             <div className="day-temps">
//               <span className="temp-max">{Math.round(d.max)}°</span>
//               <span className="temp-min">{Math.round(d.min)}°</span>
//             </div>
//           </article>
//         );
//       })}
//     </div>
//   );
// }



// ...existing code...
import React from "react";
import { weatherCodeToDescription } from "../services/weather";
import WeatherIcon from "./WeatherIcon";

type Day = {
  date: string;
  max: number;
  min: number;
  weathercode: number;
};

export default function ForecastList({ days, onDayClick }: { days: Day[]; onDayClick?: (date: string) => void }) {
  return (
    <div className="forecast-list" role="list">
      {days.map((d) => {
        const weekday = new Date(d.date).toLocaleDateString(undefined, { weekday: "short" });
        const desc = weatherCodeToDescription(d.weathercode);
        return (
          <article key={d.date} className="day-card" role="listitem" aria-label={`${d.date} ${desc}`}>
            <button
              onClick={() => onDayClick && onDayClick(d.date)}
              aria-label={`Open details for ${d.date}`}
              title="View details"
            >
              <div className="day-top">
                <div className="day-week">{weekday}</div>
                <div className="day-date">{new Date(d.date).toLocaleDateString()}</div>
              </div>
              <div className="day-icon">
                <WeatherIcon code={d.weathercode} size={32} />
              </div>
              <div className="day-desc">{desc}</div>
              <div className="day-temps">
                <span className="temp-max">{Math.round(d.max)}°</span>
                <span className="temp-min">{Math.round(d.min)}°</span>
              </div>
            </button>
          </article>
        );
      })}
    </div>
  );
}
// ...existing code...