// ---- Imports ----

import { getDeviceLocation } from "./geolocation.js";

import {
  saveLocation,
  getSavedLocation,
  saveSensitivity,
  getSavedSensitivity
} from "./preferences.js";

import { fetchLocations, fetchWeather } from "./api.js";

import {
  currentLocationButton,
  locationResults,
  locationSearchForm,
  locationSearchInput,
  locationSearchStatus,
  forecastSlider,
  forecastTime,
  sensitivitySlider,
  sensitivityLabel,
  locationToggle,
  locationPanel,
  activeLocation,
  settingsToggle,
  settingsBack
} from "./elements.js";

import {
  updateWeather,
  renderWeatherStatus,
  setLocationControlsDisabled,
  setLocationPanelOpen,
  setSettingsPanelOpen
} from "./ui.js";


// ---- Application state ----

let weatherTimeline = [];
let locationSearchTimer = null;
let locationSearchRequestId = 0;


// ---- Weather loading ----

// Reset weather state and display the application status
function showWeatherStatus(message) {
  weatherTimeline = [];
  renderWeatherStatus(message);
}

// Retrieve and display weather for the selected location
async function loadWeather(location, rememberLocation = true) {

  if (!location) {
    return;
  }

  setLocationControlsDisabled(true);
  showWeatherStatus("Loading weather...");

  try {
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
    if (rememberLocation) {
      saveLocation(location);
    }
    setLocationPanelOpen(false);

  } catch (error) {
    showWeatherStatus("Unable to load weather data.");
    console.error(error);
  } finally {
    setLocationControlsDisabled(false);
  }

}


// ---- Location search ----

// Display matching locations as clickable search results
function populateLocations(results) {
  locationResults.replaceChildren();

  for (const result of results) {
    const location = {
      name: result.name,
      latitude: result.latitude,
      longitude: result.longitude
    };

    const listItem = document.createElement("li");
    const button = document.createElement("button");

    button.type = "button";

    button.textContent =
      [result.name, result.admin2, result.admin1]
        .filter(Boolean)
        .join(", ");

    button.addEventListener("click", () => {
      loadWeather(location);
    });

    listItem.appendChild(button);
    locationResults.appendChild(listItem);
  }
}

// Validate the search input and schedule a location search
// Wait for the user to finish typing to avoid unnecessary API requests
function queueLocationSearch(delay = 300) {
  clearTimeout(locationSearchTimer);

  locationSearchRequestId += 1;
  const requestId = locationSearchRequestId;

  const searchTerm = locationSearchInput.value.trim();

  locationResults.replaceChildren();
  locationSearchStatus.textContent = "";

  if (searchTerm.length < 2) {
    return;
  }

  locationSearchTimer = setTimeout(() => {
    searchLocations(searchTerm, requestId);
  }, delay);
}

// Retrieve matching locations from the API
async function searchLocations(searchTerm, requestId) {
  locationSearchStatus.textContent = "Searching...";

  try {
    const results = await fetchLocations(searchTerm);

    // Ignore responses from outdated searches
    if (requestId !== locationSearchRequestId) {
      return;
    }

    if (results.length === 0) {
      locationSearchStatus.textContent = "No matching locations.";
      return;
    }

    populateLocations(results);

    locationSearchStatus.textContent =
      `${results.length} locations found.`;

  } catch (error) {
    if (requestId !== locationSearchRequestId) {
      return;
    }

    locationSearchStatus.textContent = "Location search failed.";
    console.error(error);
  }
}

// ---- Device location ----

// Retrieve the user's device location and load its weather
async function useCurrentLocation() {
  // Invalidate any pending location searches
  clearTimeout(locationSearchTimer);
  locationSearchRequestId += 1;

  locationResults.replaceChildren();
  locationSearchInput.value = "";
  locationSearchStatus.textContent = "Finding your location...";
  setLocationControlsDisabled(true);

  try {
    const location = await getDeviceLocation();

    locationSearchStatus.textContent = "";

    await loadWeather(location, false);

  } catch (error) {
    locationSearchStatus.textContent =
      "Unable to access your location. Please search instead.";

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

// Update the displayed sensitivity label
function updateSensitivityLabel(sensitivity) {
  const labels = [
    "Feel much colder",
    "Feel slightly colder",
    "Average",
    "Feel slightly warmer",
    "Feel much warmer"
  ];

  sensitivityLabel.textContent = labels[sensitivity + 2];
}

// Save the user's preference and recalculate recommendations
function handleSensitivityChange() {
  const sensitivity = Number(sensitivitySlider.value);

  updateSensitivityLabel(sensitivity);
  saveSensitivity(sensitivity);
  showSelectedForecast();
}

// ---- Event listeners ----

currentLocationButton.addEventListener("click", useCurrentLocation);

locationSearchInput.addEventListener("input", () => {
  queueLocationSearch();
});

locationSearchForm.addEventListener("submit", event => {
  event.preventDefault();
  queueLocationSearch(0);
});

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

const savedSensitivity = getSavedSensitivity();

sensitivitySlider.value = String(savedSensitivity);
updateSensitivityLabel(savedSensitivity);

const savedLocation = getSavedLocation();

if (savedLocation) {
  loadWeather(savedLocation);
} else {
  showWeatherStatus("Search for a location to get started.");
  setLocationPanelOpen(true);
}