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

  // ---- Exports ----

export {
  locationSelect,
  locationSearchForm,
  locationSearchInput,
  locationSearchStatus,
  locationSearchButton,
  forecastSlider,
  forecastTime,
  sensitivitySlider,
  sensitivityLabel,
  locationToggle,
  locationPanel,
  activeLocation,
  settingsToggle,
  settingsPanel,
  dashboardView,
  settingsBack
};