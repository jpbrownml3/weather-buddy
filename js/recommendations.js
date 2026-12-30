// ---- Imports ----

import { getWeatherCategory } from "./weather.js";

// ---- Clothing catalogue ----

const clothingLabels = {
  heavyWinterCoat: "Heavy winter coat",
  winterJacket: "Winter jacket",
  warmJacket: "Warm jacket",
  lightJacket: "Light jacket",
  jumper: "Jumper",
  lightJumper: "Light jumper",
  tShirt: "T-shirt",
  trousers: "Trousers",
  shorts: "Shorts",
  boots: "Boots",
  trainers: "Trainers",
  hat: "Hat",
  gloves: "Gloves",
  waterproofLayer: "Waterproof outer layer"
};

// ---- Clothing recommendations ----

// Determine clothing items based on personal sensitivity
function getTemperatureOutfit(temperature, sensitivity) {
  const adjustedTemperature = temperature + sensitivity * 2;

  if (adjustedTemperature < 0) {
    return ["jumper", "heavyWinterCoat", "trousers", "boots", "hat", "gloves"];
  } else if (adjustedTemperature < 5) {
    return ["jumper", "winterJacket", "trousers", "boots"];
  } else if (adjustedTemperature < 10) {
    return ["jumper", "warmJacket", "trousers", "trainers"];
  } else if (adjustedTemperature < 15) {
    return ["tShirt", "lightJacket", "trousers", "trainers"];
  } else if (adjustedTemperature < 20) {
    return ["lightJumper", "trousers", "trainers"];
  } else if (adjustedTemperature < 25) {
    return ["tShirt", "trousers", "trainers"];
  } else {
    return ["tShirt", "shorts", "trainers"];
  }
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