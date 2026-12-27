// Location configuration
let locations = {
  edinburgh: { latitude: 55.95, longitude: -3.19 },
  glasgow: { latitude: 55.86, longitude: -4.25 },
  london: { latitude: 51.51, longitude: -0.13 },
  manchester: { latitude: 53.48, longitude: -2.24 }
};

// Element references
const locationSelect =
  document.getElementById("location-select");

const locationSearchForm =
  document.getElementById("location-search-form");

const locationSearchInput =
  document.getElementById("location-search");

const locationSearchStatus =
  document.getElementById("location-search-status");

const locationSearchButton =
  locationSearchForm.querySelector("button");

// Search for locations within the UK
async function fetchLocations(searchTerm) {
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

// Retrieve current weather data from Open-Meteo
async function fetchCurrentWeather(location) {
  const url = "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${location.latitude}&longitude=${location.longitude}` +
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

// Clear weather readings and display the application status
function showWeatherStatus(message) {
  document.getElementById("temperature-value").textContent = "--°C";
  document.getElementById("weather-condition").textContent = "--";
  document.getElementById("feels-like-value").textContent = "--°C";
  document.getElementById("wind-speed-value").textContent = "-- km/h";
  document.getElementById("clothing-recommendation").textContent =
    message;
}

// Prevent interactions while location requests are running
function setLocationControlsDisabled(disabled) {
  locationSelect.disabled = disabled;
  locationSearchInput.disabled = disabled;
  locationSearchButton.disabled = disabled;
}

// Retrieve and display weather for the selected location
async function loadWeather() {
  setLocationControlsDisabled(true);
  showWeatherStatus("Loading weather...");

  try {
    const location = locations[locationSelect.value];
    const weather = await fetchCurrentWeather(location);
    updateWeather(weather);
  } catch (error) {
    showWeatherStatus("Unable to load weather data.");
    console.error(error);
  } finally {
    setLocationControlsDisabled(false);
  }
}

// Populate the dropdown with matching locations
function populateLocations(results) {
  locations = {};

  const placeholder = document.createElement("option");
  placeholder.textContent = "Choose a location";
  placeholder.value = "";
  placeholder.disabled = true;
  placeholder.selected = true;

  locationSelect.replaceChildren(placeholder);

  for (const result of results) {
    const locationId = String(result.id);

    locations[locationId] = {
      latitude: result.latitude,
      longitude: result.longitude
    };

    const option = document.createElement("option");

    option.value = locationId;
    option.textContent =
      [result.name, result.admin2, result.admin1]
        .filter(Boolean)
        .join(", ");

    locationSelect.appendChild(option);
  }

  showWeatherStatus("Select a location.");
}

// Handle location search submissions
async function searchLocations(event) {
  event.preventDefault();

  const searchTerm = locationSearchInput.value.trim();

  if (searchTerm.length < 2) {
  locationSearchStatus.textContent =
    "Enter at least two characters.";
  return;
}

  locationSearchStatus.textContent = "Searching...";
  setLocationControlsDisabled(true);

  try {
    const results = await fetchLocations(searchTerm);

    if (results.length === 0) {
      locationSearchStatus.textContent = "No matching locations.";
      return;
    }
    
    populateLocations(results);

    locationSearchStatus.textContent =
      `${results.length} locations found.`;
  } catch (error) {
    locationSearchStatus.textContent = "Location search failed.";
    console.error(error);
  } finally {
    setLocationControlsDisabled(false);
  }
}

// Event listeners
locationSelect.addEventListener("change", loadWeather);
locationSearchForm.addEventListener("submit", searchLocations);

// Initialise the application
loadWeather();