

// Retrieve current weather data from Open-Meteo
async function fetchCurrentTemperature() {
  const url = "https://api.open-meteo.com/v1/forecast" +
    "?latitude=55.95&longitude=-3.19" +
    "&current=temperature_2m";

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Weather request failed");
  }

  const data = await response.json();

  return data.current.temperature_2m;
}

// Business logic
function getRecommendation(temperature) {
  if (temperature < 10) {
    return "Wear a warm jacket.";
  } else {
    return "Wear a light jumper.";
  }
}

// Update the user interface
function updateWeather(temperature) {
  document.getElementById("temperature-value").textContent =
    temperature + "°C";

  document.getElementById("clothing-recommendation").textContent =
    getRecommendation(temperature);
}

// Retrieve and display weather on application startup
async function loadWeather() {
  try {
    const temperature = await fetchCurrentTemperature();
    updateWeather(temperature);
  } catch (error) {
    document.getElementById("clothing-recommendation").textContent =
      "Unable to load weather data.";
    console.error(error);
  }
}

// Initialise the application
loadWeather();