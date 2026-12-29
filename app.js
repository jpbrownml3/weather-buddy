// ---- Configuration ----

let locations = {
  edinburgh: {
    name: "Edinburgh",
    latitude: 55.95,
    longitude: -3.19
  },
  glasgow: {
    name: "Glasgow",
    latitude: 55.86,
    longitude: -4.25
  },
  london: {
    name: "London",
    latitude: 51.51,
    longitude: -0.13
  },
  manchester: {
    name: "Manchester",
    latitude: 53.48,
    longitude: -2.24
  }
};

// ---- Application state ----

let weatherTimeline = [];

// ---- Element references ----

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

const forecastSlider =
  document.getElementById("forecast-slider");

const forecastTime =
  document.getElementById("forecast-time");

const sensitivitySlider =
  document.getElementById("sensitivity-slider");

const sensitivityLabel =
  document.getElementById("sensitivity-label");

const locationToggle =
  document.getElementById("location-toggle");

const locationPanel =
  document.getElementById("location-panel");

const activeLocation =
  document.getElementById("active-location");

const settingsToggle =
  document.getElementById("settings-toggle");

const settingsPanel =
  document.getElementById("settings-panel");

const dashboardView =
  document.getElementById("dashboard-view");

const settingsBack =
  document.getElementById("settings-back");

// ---- API requests ----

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

// Retrieve current and hourly weather data from Open-Meteo
async function fetchWeather(location) {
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


// ---- Business logic ----

// Determine clothing recommendations based on personal sensitivity
function getRecommendation(temperature, sensitivity) {
  // Apply a personal adjustment without changing the actual weather
  const adjustedTemperature = temperature + sensitivity * 2;

  if (adjustedTemperature < 10) {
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

// Group weather codes into visual weather categories
function getWeatherCategory(weatherCode) {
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

// ---- User interface functions ----

// Apply a background theme based on weather and daylight
function updateWeatherBackground(weather) {
  if (weather.isDay) {
    document.body.dataset.weatherTheme = "day";
  } else {
    document.body.dataset.weatherTheme = "night";
  }

  document.body.dataset.weatherCondition =
    getWeatherCategory(weather.weatherCode);
}

// Update the user interface
function updateWeather(weather) {
  updateWeatherBackground(weather);
  
  document.getElementById("temperature-value").textContent =
    weather.temperature + "°C";

  document.getElementById("weather-condition").textContent =
    getWeatherDescription(weather.weatherCode);

  document.getElementById("feels-like-value").textContent =
    weather.feelsLike + "°C";

  document.getElementById("wind-speed-value").textContent =
    (weather.windSpeedMph ?? "--") + " mph";

  document.getElementById("humidity-value").textContent =
    (weather.humidity ?? "--") + "%";

  document.getElementById("precipitation-chance-value").textContent =
    (weather.precipitationChance ?? "--") + "%";

  const sensitivity = Number(sensitivitySlider.value);

  document.getElementById("clothing-recommendation").textContent =
    getRecommendation(weather.feelsLike, sensitivity);
}

// Clear weather readings and display the application status
function showWeatherStatus(message) {
  delete document.body.dataset.weatherTheme;
  delete document.body.dataset.weatherCondition;
  weatherTimeline = [];
  forecastSlider.disabled = true;
  forecastSlider.value = "0";
  forecastTime.textContent = "Now";
  document.getElementById("temperature-value").textContent = "--°C";
  document.getElementById("weather-condition").textContent = "--";
  document.getElementById("feels-like-value").textContent = "--°C";
  document.getElementById("wind-speed-value").textContent = "-- mph";
  document.getElementById("humidity-value").textContent = "--%";
  document.getElementById("precipitation-chance-value").textContent = "--%";
  document.getElementById("clothing-recommendation").textContent = message;
}

// Prevent interactions while location requests are running
function setLocationControlsDisabled(disabled) {
  locationSelect.disabled = disabled;
  locationSearchInput.disabled = disabled;
  locationSearchButton.disabled = disabled;
}

// Control visibility of the location search panel
function setLocationPanelOpen(isOpen) {
  locationPanel.hidden = !isOpen;

  locationToggle.setAttribute(
    "aria-expanded",
    String(isOpen)
  );
}

// Switch between the dashboard and settings views
function setSettingsPanelOpen(isOpen) {
  dashboardView.hidden = isOpen;
  settingsPanel.hidden = !isOpen;

  settingsToggle.setAttribute(
    "aria-expanded",
    String(isOpen)
  );

  document.body.classList.toggle(
    "settings-view-active",
    isOpen
  );

  if (isOpen) {
    settingsBack.focus();
  } else {
    settingsToggle.focus();
  }
}

// ---- Weather loading ----

// Retrieve and display weather for the selected location
async function loadWeather() {
  setLocationControlsDisabled(true);
  showWeatherStatus("Loading weather...");

  try {
    const location = locations[locationSelect.value];

    activeLocation.textContent = location.name;

    const weatherData = await fetchWeather(location);

    // Combine current weather with future hourly forecasts
    weatherTimeline = [
      weatherData.current,
      ...weatherData.hourly.slice(1)
    ];
    
    forecastSlider.max = weatherTimeline.length - 1;
    forecastSlider.value = "0";
    forecastSlider.disabled = false;
    
    updateWeather(weatherTimeline[0]);
    setLocationPanelOpen(false);
  
  } catch (error) {
    showWeatherStatus("Unable to load weather data.");
    console.error(error);
  } finally {
    setLocationControlsDisabled(false);
  }
}


// ---- Location search ----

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
      name: result.name,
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

// ---- Forecast selection ----

// Display weather for the selected forecast time
function showSelectedForecast() {
  const index = Number(forecastSlider.value);
  const weather = weatherTimeline[index];

  if (!weather) {
    return;
  }

  updateWeather(weather);

  if (index === 0) {
    forecastTime.textContent = "Now";
  } else {
    const time = weather.time.slice(11, 16);
    const forecastDate = weather.time.slice(0, 10);
    const currentDate = weatherTimeline[0].time.slice(0, 10);

    if (forecastDate !== currentDate) {
      forecastTime.textContent = "Tomorrow " + time;
    } else {
      forecastTime.textContent = time;
    }
  }
}

// ---- Temperature sensitivity ----

// Update preferences and recalculate clothing recommendations
function handleSensitivityChange() {
  const sensitivity = Number(sensitivitySlider.value);

  const labels = [
    "Feel much colder",
    "Feel slightly colder",
    "Average",
    "Feel slightly warmer",
    "Feel much warmer"
  ];

  sensitivityLabel.textContent = labels[sensitivity + 2];

  showSelectedForecast();
}

// ---- Event listeners ----

locationSelect.addEventListener("change", loadWeather);
locationSearchForm.addEventListener("submit", searchLocations);
forecastSlider.addEventListener("input", showSelectedForecast);
sensitivitySlider.addEventListener("input", handleSensitivityChange);

locationToggle.addEventListener("click", () => {
  setLocationPanelOpen(locationPanel.hidden);
});

settingsToggle.addEventListener("click", () => {
  setLocationPanelOpen(false);
  setSettingsPanelOpen(true);
});

settingsBack.addEventListener("click", () => {
  setSettingsPanelOpen(false);
});



// ---- Initialisation ----

loadWeather();