const temperature = 3;

document.getElementById("temperature-value").textContent =
  temperature + "°C";

let recommendation;

if (temperature < 10) {
  recommendation = "Wear a warm jacket.";
} else {
  recommendation = "Wear a light jumper.";
}

document.getElementById("clothing-recommendation").textContent =
  recommendation;