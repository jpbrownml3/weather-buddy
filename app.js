

// Retrieve current weather data from Open-Meteo
async function fetchCurrentWeather() {
  const url = "https://api.open-meteo.com/v1/forecast" +
    "?latitude=55.95&longitude=-3.19" +
    "&current=temperature_2m,apparent_temperature," +
    "wind_speed_10m,weather_code";

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Weather request failed");
  }

  const data = await response.json();

  return {
    temperature: data.current.temperature_2m,
    feelsLike: data.current.apparent_temperature,
    windSpeedKmh: data.current.wind_speed_10m,
    weatherCode: data.current.weather_code
  };
}

// Business logic
function getRecommendation(temperature) {
  if (temperature < 10) {
    return "Wear a warm jacket.";
  } else {
    return "Wear a light jumper.";
  }
}

// Translate WMO weather codes into readable descriptions
function getWeatherDescription(weatherCode) {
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

// Update the user interface
function updateWeather(weather) {
  document.getElementById("temperature-value").textContent =
    weather.temperature + "°C";
    
  document.getElementById("weather-condition").textContent =
    getWeatherDescription(weather.weatherCode);

  document.getElementById("feels-like-value").textContent =
    weather.feelsLike + "°C";

  document.getElementById("wind-speed-value").textContent =
    weather.windSpeedKmh + " km/h";

  document.getElementById("clothing-recommendation").textContent =
    getRecommendation(weather.feelsLike);
}

// Retrieve and display weather on application startup
async function loadWeather() {
  try {
    const weather = await fetchCurrentWeather();
    updateWeather(weather);
  } catch (error) {
    document.getElementById("clothing-recommendation").textContent =
      "Unable to load weather data.";
    console.error(error);
  }
}

// Initialise the application
loadWeather();