// ---- Dev script to preview recommendations ----


// ---- Instructions ----

// Purpose: Manually explore clothing recommendations.
//
// 1. Edit or add scenarios in the configuration section.
// 2. Save this file.
// 3. Run from the project root:
//    node scripts/preview-recommendations.mjs
//
// No development server or internet connection required.
//
// Temperature (feels-like Celsius):
//   -5 = Freezing
//    0 = Freezing point
//    5 = Cold
//   10 = Chilly
//   15 = Mild
//   20 = Warm
//   25 = Hot
//
// Sensitivity:
//   -2 = Feel much colder     (-4°C adjustment)
//   -1 = Feel slightly colder (-2°C adjustment)
//    0 = Average              (no adjustment)
//    1 = Feel slightly warmer (+2°C adjustment)
//    2 = Feel much warmer     (+4°C adjustment)
//
// Weather code (WMO):
//    0 = Clear sky
//    1 = Mostly clear
//    2 = Partly cloudy
//    3 = Overcast
//
//   45 = Fog
//   48 = Icy fog
//
//   51 = Light drizzle
//   53 = Drizzle
//   55 = Heavy drizzle
//   56 = Light freezing drizzle
//   57 = Heavy freezing drizzle
//
//   61 = Light rain
//   63 = Rain
//   65 = Heavy rain
//   66 = Light freezing rain
//   67 = Heavy freezing rain
//
//   71 = Light snow
//   73 = Snow
//   75 = Heavy snow
//   77 = Snow grains
//
//   80 = Light rain showers
//   81 = Rain showers
//   82 = Intense rain showers
//   85 = Light snow showers
//   86 = Heavy snow showers
//
//   95 = Thunderstorm
//   96 = Thunderstorm with slight hail
//   99 = Thunderstorm with heavy hail


// ---- Imports ----

import {
  getRecommendation,
  getClothingLabel,
  getAdjustedTemperature
} from "../js/recommendations.js";

import {
  getWeatherDescription
} from "../js/weather.js";


// ---- Configuration (edit this section) ----

const scenarios = [

  // Temperature boundaries
  { name: "Freezing", temperature: -5, sensitivity: 0, weatherCode: 0 },
  { name: "Boundary 0°C", temperature: 0, sensitivity: 0, weatherCode: 0 },
  { name: "Boundary 5°C", temperature: 5, sensitivity: 0, weatherCode: 0 },
  { name: "Just below 10°C", temperature: 9.9, sensitivity: 0, weatherCode: 0 },
  { name: "Boundary 10°C", temperature: 10, sensitivity: 0, weatherCode: 0 },
  { name: "Boundary 15°C", temperature: 15, sensitivity: 0, weatherCode: 0 },
  { name: "Boundary 20°C", temperature: 20, sensitivity: 0, weatherCode: 0 },
  { name: "Boundary 25°C", temperature: 25, sensitivity: 0, weatherCode: 0 },

  // Personal sensitivity
  { name: "Feels much colder", temperature: 7, sensitivity: -2, weatherCode: 0 },
  { name: "Average sensitivity", temperature: 7, sensitivity: 0, weatherCode: 0 },
  { name: "Feels much warmer", temperature: 7, sensitivity: 2, weatherCode: 0 },

  // Weather conditions
  { name: "Rainy weather", temperature: 7, sensitivity: 0, weatherCode: 61 },
  { name: "Snowy weather", temperature: 7, sensitivity: 0, weatherCode: 71 },
  { name: "Dry weather after rain and snow", temperature: 7, sensitivity: 0, weatherCode: 0 },
  { name: "Freezing and snowy", temperature: -5, sensitivity: 0, weatherCode: 75 }

];


// ---- Execution (no changes required) ----

for (const scenario of scenarios) {
  const adjustedTemperature = getAdjustedTemperature(
    scenario.temperature,
    scenario.sensitivity
  );

  const outfit = getRecommendation(
    scenario.temperature,
    scenario.sensitivity,
    scenario.weatherCode
  );

  console.log("----------------------------");
  console.log("Scenario:", scenario.name);
  console.log("Feels like:", scenario.temperature + "°C");
  console.log("Sensitivity:", scenario.sensitivity);
  console.log("Adjusted temperature:", adjustedTemperature + "°C");
  console.log("Weather:", getWeatherDescription(scenario.weatherCode));
  console.log("Clothing:", outfit.map(getClothingLabel).join(", "));
}