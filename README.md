```markdown
# Weather 10-Day App (React + TypeScript + Vite)

A lightweight, professional-looking weather app that shows current weather and a 10-day forecast using the free Open-Meteo APIs. No API key required.

Features
- Search by city name (uses Open-Meteo geocoding).
- Use device location (via browser geolocation).
- Shows current weather (temperature, wind, description) and a 10-day forecast.
- Responsive, modern UI.

Quick start
1. Clone or copy the files into a directory.
2. Install dependencies:
   npm install
3. Start dev server:
   npm run dev
4. Open http://localhost:5173

Notes
- Uses Open-Meteo (https://open-meteo.com). No API key required.
- If you want custom icons, replace the built-in emoji/icon mapping in src/utils/weatherCodes.ts.

Structure
- src/
  - main.tsx
  - App.tsx
  - components/
    - CurrentWeather.tsx
    - ForecastList.tsx
  - services/
    - weather.ts
  - styles.css
- index.html
- package.json
- tsconfig.json
- vite.config.ts

License: MIT
```