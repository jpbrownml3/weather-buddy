// ---- API requests ----

// Search for locations within the UK
export async function fetchLocations(searchTerm) {
  const params = new URLSearchParams({
    name: searchTerm,
    count: "10",
    countryCode: "GB"
  });

  const url =
    "https://geocoding-api.open-meteo.com/v1/search?" +
    params.toString();

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Location search failed");
  }

  const data = await response.json();

  return data.results ?? [];
}

// Retrieve current and hourly weather data from Open-Meteo
export async function fetchWeather(location) {
  const variables = "temperature_2m,apparent_temperature," +
  "wind_speed_10m,weather_code,relative_humidity_2m," +
  "is_day";

  const params = new URLSearchParams({
    latitude: location.latitude,
    longitude: location.longitude,
    current: variables,
    hourly: variables + ",precipitation_probability",
    forecast_hours: "25",
    timezone: "auto",
    wind_speed_unit: "mph"
  });

  const url =
    "https://api.open-meteo.com/v1/forecast?" +
    params.toString();

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Weather request failed");
  }

  const data = await response.json();

  // Extract current weather
  const current = {
    time: data.current.time,
    temperature: data.current.temperature_2m,
    feelsLike: data.current.apparent_temperature,
    windSpeedMph: data.current.wind_speed_10m,
    weatherCode: data.current.weather_code,
    humidity: data.current.relative_humidity_2m,
    isDay: data.current.is_day === 1,
    precipitationChance: data.hourly.precipitation_probability[1]
  };

  // Transform hourly arrays into individual weather objects
  const hourly = data.hourly.time.map((time, index) => ({
    time: time,
    temperature: data.hourly.temperature_2m[index],
    feelsLike: data.hourly.apparent_temperature[index],
    windSpeedMph: data.hourly.wind_speed_10m[index],
    weatherCode: data.hourly.weather_code[index],
    humidity: data.hourly.relative_humidity_2m[index],
    isDay: data.hourly.is_day[index] === 1,
    precipitationChance: data.hourly.precipitation_probability[index]
  }));

  return { current, hourly };
}
