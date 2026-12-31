// ---- Configuration ----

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