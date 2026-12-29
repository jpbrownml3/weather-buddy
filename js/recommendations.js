// ---- Clothing recommendations ----

// Determine clothing recommendations based on personal sensitivity
export function getRecommendation(temperature, sensitivity) {
  // Apply a personal adjustment without changing the actual weather
  const adjustedTemperature = temperature + sensitivity * 2;

  if (adjustedTemperature < 10) {
    return "Wear a warm jacket.";
  } else {
    return "Wear a light jumper.";
  }
}