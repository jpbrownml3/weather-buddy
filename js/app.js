// ---- Imports ----

import { fetchLocations, fetchWeather } from "./api.js";
import { getWeatherDescription, getWeatherCategory } from "./weather.js";
import { getRecommendation } from "./recommendations.js";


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