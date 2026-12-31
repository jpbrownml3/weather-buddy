// ---- Device geolocation ----

// Request the device's location with the user's permission
// Return approximate coordinates suitable for weather requests
export function getDeviceLocation() {
  return new Promise((resolve, reject) => {

    if (!navigator.geolocation) {
      reject(new Error("Device location is unavailable."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        resolve({
          name: "Current location",
          latitude: Math.round(position.coords.latitude * 100) / 100,
          longitude: Math.round(position.coords.longitude * 100) / 100
        });
      },
      reject,
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 0
      }
    );

  });
}