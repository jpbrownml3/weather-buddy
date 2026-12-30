// ---- Dev script to preview recommendations ----


// ---- Instructions ----

// Purpose: Manually explore clothing recommendations.
//
// 1. Edit or add scenarios in the configuration section.
// 2. Save this file.
// 3. Run from the project root:
//    node scripts/preview-recommendations.mjs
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
//    2 = Feel much warmer      (+4°C adjustment)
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
  getClothingLabel
} from "../js/recommendations.js";

import {
  getWeatherDescription
} from "../js/weather.js";


// ---- Configuration (edit this section) ----

const scenarios = [
  {
    temperature: 10,
    sensitivity: 0,
    weatherCode: 0
  },
  {
    temperature: 7,
    sensitivity: 2,
    weatherCode: 61
  },
  {
    temperature: 7,
    sensitivity: 0,
    weatherCode: 71
  }
];


// ---- Execution (no changes required) ----

for (const scenario of scenarios) {
  const outfit = getRecommendation(
    scenario.temperature,
    scenario.sensitivity,
    scenario.weatherCode
  );

  console.log("----------------------------");
  console.log("Temperature:", scenario.temperature + "°C");
  console.log("Sensitivity:", scenario.sensitivity);
  console.log("Weather:", getWeatherDescription(scenario.weatherCode));
  console.log("Clothing:", outfit.map(getClothingLabel).join(", "));
}