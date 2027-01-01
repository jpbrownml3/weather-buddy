// ---- Imports ----

import { getWeatherDescription, getWeatherCategory } from "./weather.js";
import {
  getRecommendation,
  getClothingLabel
} from "./recommendations.js";

import {
  currentLocationButton,
  locationResults,
  locationSearchInput,
  forecastSlider,
  forecastTime,
  sensitivitySlider,
  locationToggle,
  locationPanel,
  settingsToggle,
  settingsPanel,
  dashboardView,
  settingsBack,
  outfitLayout,
  clothingList
} from "./elements.js";

import { renderAvatar } from "./avatar.js";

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

// Display the recommended outfit as individual clothing items
function renderOutfit(clothingItems) {
  clothingList.replaceChildren();

  for (const itemId of clothingItems) {
    const listItem = document.createElement("li");

    listItem.textContent = getClothingLabel(itemId);

    clothingList.appendChild(listItem);
  }

  document.getElementById("clothing-recommendation").textContent = "";

  outfitLayout.hidden = false;
  renderAvatar(clothingItems);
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

  const clothingItems = getRecommendation(
    weather.feelsLike,
    sensitivity,
    weather.weatherCode
  );

  renderOutfit(clothingItems);
}

// Clear weather readings and display the application status
function renderWeatherStatus(message) {
  delete document.body.dataset.weatherTheme;
  delete document.body.dataset.weatherCondition;
  forecastSlider.disabled = true;
  forecastSlider.value = "0";
  forecastTime.textContent = "Now";
  document.getElementById("temperature-value").textContent = "--°C";
  document.getElementById("weather-condition").textContent = "--";
  document.getElementById("feels-like-value").textContent = "--°C";
  document.getElementById("wind-speed-value").textContent = "-- mph";
  document.getElementById("humidity-value").textContent = "--%";
  document.getElementById("precipitation-chance-value").textContent = "--%";
  clothingList.replaceChildren();
  outfitLayout.hidden = true;
  document.getElementById("clothing-recommendation").textContent = message;
}

// Prevent interactions while location requests are running
function setLocationControlsDisabled(disabled) {
  locationSearchInput.disabled = disabled;
  currentLocationButton.disabled = disabled;

  for (const button of locationResults.querySelectorAll("button")) {
    button.disabled = disabled;
  }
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

// ---- Exports ----

export {
  updateWeather,
  renderWeatherStatus,
  setLocationControlsDisabled,
  setLocationPanelOpen,
  setSettingsPanelOpen
};