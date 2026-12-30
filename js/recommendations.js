// ---- Imports ----
import { getWeatherCategory } from "./weather.js";

import clothingLabels from "../config/clothing.json" with { type: "json" };

import temperatureRules from "../config/temperature-rules.json" with { type: "json" };


// ---- Clothing recommendations ----

// Adjust feels-like temperature for personal sensitivity
export function getAdjustedTemperature(temperature, sensitivity) {
  return temperature + sensitivity * 2;
}

// Select an outfit using the configured temperature rules
function getTemperatureOutfit(temperature, sensitivity) {
  const adjustedTemperature = getAdjustedTemperature(temperature, sensitivity);

  const matchingRule = temperatureRules.find(rule =>
    rule.below === null || adjustedTemperature < rule.below
  );

  return [...matchingRule.items];
}

// Combine temperature and weather-based clothing rules
export function getRecommendation(temperature, sensitivity, weatherCode) {
  const outfit = getTemperatureOutfit(temperature, sensitivity);
  const weatherCategory = getWeatherCategory(weatherCode);

  if (weatherCategory === "rainy") {
    outfit.push("waterproofLayer");
  }

  // Replace trainers with boots in snowy conditions
  if (weatherCategory === "snowy") {
    const trainerIndex = outfit.indexOf("trainers");

    // Only if trainers are found in the array
    if (trainerIndex !== -1) {
      outfit[trainerIndex] = "boots";
    }
  }

  return outfit;
}

// Retrieve the display label for a clothing item
export function getClothingLabel(itemId) {
  return clothingLabels[itemId];
}