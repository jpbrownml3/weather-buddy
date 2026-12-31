// ---- Imports ----

import test, { beforeEach, after } from "node:test";
import assert from "node:assert/strict";

import {
  saveLocation,
  getSavedLocation,
  saveSensitivity,
  getSavedSensitivity
} from "../js/preferences.js";


// ---- Mock browser storage ----

const storage = new Map();

const originalStorage = Object.getOwnPropertyDescriptor(
  globalThis,
  "localStorage"
);

// Simulate the browser's localStorage interface
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  writable: true,
  value: {
    getItem(key) {
      return storage.get(key) ?? null;
    },
    setItem(key, value) {
      storage.set(key, String(value));
    }
  }
});


// ---- Test setup and cleanup ----

// Start every test with empty storage
beforeEach(() => {
  storage.clear();
});

// Restore the original environment after all tests
after(() => {
  if (originalStorage) {
    Object.defineProperty(
      globalThis,
      "localStorage",
      originalStorage
    );
  } else {
    delete globalThis.localStorage;
  }
});

// ---- Location preference tests ----

test("No saved location returns null", () => {
  assert.equal(getSavedLocation(), null);
});

test("Saved location can be retrieved", () => {
  const location = {
    name: "Glasgow",
    latitude: 55.86,
    longitude: -4.25
  };

  saveLocation(location);

  assert.deepEqual(getSavedLocation(), location);
});

test("Invalid saved location is rejected", () => {
  const location = {
    name: "Invalid location",
    latitude: 999,
    longitude: 0
  };

  saveLocation(location);

  assert.equal(getSavedLocation(), null);
});

// ---- Sensitivity preference tests ----

test("No saved sensitivity defaults to average", () => {
  assert.equal(getSavedSensitivity(), 0);
});

test("All supported sensitivity values can be saved", () => {
  for (const sensitivity of [-2, -1, 0, 1, 2]) {
    saveSensitivity(sensitivity);

    assert.equal(getSavedSensitivity(), sensitivity);
  }
});

test("Invalid sensitivity does not replace a saved preference", () => {
  saveSensitivity(-1);
  saveSensitivity(99);

  assert.equal(getSavedSensitivity(), -1);
});

test("Invalid stored sensitivity defaults to average", () => {
  localStorage.setItem("weather-buddy:sensitivity", "invalid");

  assert.equal(getSavedSensitivity(), 0);
});