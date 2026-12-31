// ---- Configuration ----

const SENSITIVITY_STORAGE_KEY = "weather-buddy:sensitivity";
const LOCATION_STORAGE_KEY = "weather-buddy:last-location";


// ---- Location preferences ----

// Save the selected location in browser storage
export function saveLocation(location) {
  try {
    localStorage.setItem(
      LOCATION_STORAGE_KEY,
      JSON.stringify(location)
    );
  } catch (error) {
    console.warn("Unable to save location.", error);
  }
}

// Retrieve the previously selected location from browser storage
export function getSavedLocation() {
    try {
        const savedValue = localStorage.getItem(LOCATION_STORAGE_KEY);

        if (savedValue === null) {
            return null;
        }

        const location = JSON.parse(savedValue);

        // Check that the stored location contains valid data
        if (
            !location ||
            typeof location.name !== "string" ||
            location.name.trim() === "" ||
            !Number.isFinite(location.latitude) ||
            !Number.isFinite(location.longitude) ||
            Math.abs(location.latitude) > 90 ||
            Math.abs(location.longitude) > 180
        ) {
            return null;
        }


        return location;

    } catch (error) {
        console.warn("Unable to retrieve saved location.", error);
        return null;
    }
}

// ---- Temperature sensitivity preferences ----

// Check that the sensitivity is within the supported range
function isValidSensitivity(sensitivity) {
  return Number.isInteger(sensitivity) &&
    sensitivity >= -2 &&
    sensitivity <= 2;
}

// Save the user's temperature sensitivity
export function saveSensitivity(sensitivity) {
  if (!isValidSensitivity(sensitivity)) {
    return;
  }

  try {
    localStorage.setItem(
      SENSITIVITY_STORAGE_KEY,
      String(sensitivity)
    );
  } catch (error) {
    console.warn("Unable to save sensitivity.", error);
  }
}

// Retrieve the saved sensitivity, defaulting to average
export function getSavedSensitivity() {
  try {
    const savedValue = localStorage.getItem(SENSITIVITY_STORAGE_KEY);

    if (savedValue === null) {
      return 0;
    }

    const sensitivity = Number(savedValue);

    return isValidSensitivity(sensitivity) ? sensitivity : 0;

  } catch (error) {
    console.warn("Unable to retrieve sensitivity.", error);
    return 0;
  }
}