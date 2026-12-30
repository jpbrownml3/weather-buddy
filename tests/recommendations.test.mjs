// ---- Imports ----

import test from "node:test";
import assert from "node:assert/strict";

import {
  getRecommendation,
  getAdjustedTemperature
} from "../js/recommendations.js";

// ---- Temperature sensitivity tests ----

test("Average sensitivity does not adjust temperature", () => {
  assert.equal(getAdjustedTemperature(10, 0), 10);
});

test("Warmer sensitivity increases adjusted temperature", () => {
  assert.equal(getAdjustedTemperature(10, 2), 14);
});

test("Colder sensitivity decreases adjusted temperature", () => {
  assert.equal(getAdjustedTemperature(10, -2), 6);
});


// ---- Temperature boundary tests ----

test("9.9°C selects the warm jacket outfit", () => {
  const outfit = getRecommendation(9.9, 0, 0);

  assert.deepEqual(outfit, [
    "jumper",
    "warmJacket",
    "trousers",
    "trainers"
  ]);
});

test("10°C selects the light jacket outfit", () => {
  const outfit = getRecommendation(10, 0, 0);

  assert.deepEqual(outfit, [
    "tShirt",
    "lightJacket",
    "trousers",
    "trainers"
  ]);
});

// ---- Weather condition tests ----

test("Rain adds a waterproof layer", () => {
  const outfit = getRecommendation(7, 0, 61);

  assert.ok(outfit.includes("waterproofLayer"));
});

test("Snow replaces trainers with boots", () => {
  const outfit = getRecommendation(7, 0, 71);

  assert.ok(outfit.includes("boots"));
  assert.ok(!outfit.includes("trainers"));
});

test("Snow does not duplicate boots", () => {
  const outfit = getRecommendation(-5, 0, 71);

  const boots = outfit.filter(item => item === "boots");

  assert.equal(boots.length, 1);
});


// ---- Configuration integrity tests ----

test("Weather rules do not modify the original outfit configuration", () => {
  const expectedOutfit = [...getRecommendation(7, 0, 0)];

  getRecommendation(7, 0, 61);
  getRecommendation(7, 0, 71);

  const actualOutfit = getRecommendation(7, 0, 0);

  assert.deepEqual(actualOutfit, expectedOutfit);
});