// ---- Weather interpretation ----

// Translate WMO weather codes into readable descriptions
export function getWeatherDescription(weatherCode) {
  const descriptions = {
    0: "Clear sky",
    1: "Mostly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Icy fog",
    51: "Light drizzle",
    53: "Drizzle",
    55: "Heavy drizzle",
    56: "Freezing drizzle",
    57: "Freezing drizzle",
    61: "Light rain",
    63: "Rain",
    65: "Heavy rain",
    66: "Freezing rain",
    67: "Freezing rain",
    71: "Light snow",
    73: "Snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Light showers",
    81: "Rain showers",
    82: "Intense rain showers",
    85: "Light snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with hail",
    97: "Strong thunderstorm",
    99: "Thunderstorm with heavy hail"
  };

  return descriptions[weatherCode] ?? "Unknown conditions";
}

// Group weather codes into visual weather categories
export function getWeatherCategory(weatherCode) {
  if ([0, 1].includes(weatherCode)) {
    return "clear";
  }

  if ([2, 3, 45, 48].includes(weatherCode)) {
    return "cloudy";
  }

  if ([
    51, 53, 55, 56, 57,
    61, 63, 65, 66, 67,
    80, 81, 82, 95, 96, 99
  ].includes(weatherCode)) {
    return "rainy";
  }

  if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) {
    return "snowy";
  }

  return "unknown";
}