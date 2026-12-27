// Element references
const temperatureSlider =
  document.getElementById("temperature-slider");

// Business logic
function getRecommendation(temperature) {
  if (temperature < 10) {
    return "Wear a warm jacket.";
  } else {
    return "Wear a light jumper.";
  }
}

// Update the user interface
function updateWeather() {
  const temperature = Number(temperatureSlider.value);

  document.getElementById("temperature-value").textContent =
    temperature + "°C";

  document.getElementById("clothing-recommendation").textContent =
    getRecommendation(temperature);
}

// Event listeners
temperatureSlider.addEventListener("input", updateWeather);

// Initialise the application
updateWeather();