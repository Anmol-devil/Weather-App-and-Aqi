import React from "react";
import {
  WiDaySunny,
  WiDayCloudy,
  WiCloudy,
  WiFog,
  WiShowers,
  WiRain,
  WiSnow,
  WiThunderstorm,
} from "react-icons/wi";

type Props = {
  code: number;
  className?: string;
  size?: number;
};

export default function WeatherIcon({ code, className, size = 24 }: Props) {
  let Icon = WiDaySunny;

  // WMO Weather interpretation codes (WW)
  // 0: Clear sky
  if (code === 0) Icon = WiDaySunny;
  // 1, 2, 3: Mainly clear, partly cloudy, and overcast
  else if (code === 1 || code === 2) Icon = WiDayCloudy;
  else if (code === 3) Icon = WiCloudy;
  // 45, 48: Fog and depositing rime fog
  else if (code === 45 || code === 48) Icon = WiFog;
  // 51, 53, 55: Drizzle: Light, moderate, and dense intensity
  else if (code >= 51 && code <= 55) Icon = WiShowers;
  // 56, 57: Freezing Drizzle: Light and dense intensity
  else if (code === 56 || code === 57) Icon = WiShowers;
  // 61, 63, 65: Rain: Slight, moderate and heavy intensity
  else if (code >= 61 && code <= 65) Icon = WiRain;
  // 66, 67: Freezing Rain: Light and heavy intensity
  else if (code === 66 || code === 67) Icon = WiRain;
  // 71, 73, 75: Snow fall: Slight, moderate, and heavy intensity
  else if (code >= 71 && code <= 77) Icon = WiSnow;
  // 80, 81, 82: Rain showers: Slight, moderate, and violent
  else if (code >= 80 && code <= 82) Icon = WiShowers;
  // 85, 86: Snow showers slight and heavy
  else if (code >= 85 && code <= 86) Icon = WiSnow;
  // 95, 96, 99: Thunderstorm: Slight or moderate
  else if (code >= 95 && code <= 99) Icon = WiThunderstorm;

  return <Icon className={className} size={size} />;
}
