// ---- Imports ----

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";


// ---- Mock HTML elements ----

const elements = {};

globalThis.document = {
  getElementById(id) {
    elements[id] ??= { hidden: false, style: {} };

    return elements[id];
  }
};

const { renderAvatar } = await import("../js/avatar.js");


// ---- Test preparation ----

// Reset element properties before each test
beforeEach(() => {
  for (const element of Object.values(elements)) {
    element.hidden = false;
    element.style = {};
  }
});


// ---- Avatar tests ----

test("Renders a complete modular outfit", () => {
  renderAvatar(["tShirt", "trousers", "trainers"]);

  assert.equal(elements["avatar-body"].hidden, true);
  assert.equal(elements["avatar-base"].hidden, false);
  assert.equal(elements["avatar-top"].hidden, false);
  assert.equal(elements["avatar-bottom"].hidden, false);
  assert.equal(elements["avatar-footwear"].hidden, false);
});

test("Selects boots when recommended", () => {
  renderAvatar(["jumper", "trousers", "boots"]);

  assert.equal(elements["avatar-body"].hidden, true);

  assert.equal(
    elements["avatar-footwear"].style.backgroundImage,
    'url("assets/avatar/avatar-modular-casual.png")'
  );

  assert.equal(
    elements["avatar-footwear"].style.backgroundPosition,
    "100% 100%"
  );
});

test("Renders all cold-weather clothing layers", () => {
  renderAvatar([
    "jumper",
    "heavyWinterCoat",
    "trousers",
    "boots",
    "hat",
    "gloves"
  ]);

  assert.equal(elements["avatar-body"].hidden, true);
  assert.equal(elements["avatar-outerwear"].hidden, false);
  assert.equal(elements["avatar-gloves"].hidden, false);
  assert.equal(elements["avatar-headwear"].hidden, false);
});

test("Renders raincoat and hood when recommended", () => {
  renderAvatar([
    "tShirt",
    "trousers",
    "trainers",
    "waterproofLayer"
  ]);

  assert.equal(elements["avatar-body"].hidden, true);
  assert.equal(elements["avatar-outerwear"].hidden, false);

  assert.equal(
    elements["avatar-headwear"].style.backgroundPosition,
    "100% 100%"
  );
});

test("Uses fallback when outerwear requirements conflict", () => {
  renderAvatar([
    "jumper",
    "winterJacket",
    "trousers",
    "boots",
    "waterproofLayer"
  ]);

  assert.equal(elements["avatar-body"].hidden, false);
  assert.equal(elements["avatar-base"].hidden, true);
  assert.equal(elements["avatar-outerwear"].hidden, true);
});

test("Removes unnecessary layers when the outfit changes", () => {
  renderAvatar([
    "jumper",
    "heavyWinterCoat",
    "trousers",
    "boots",
    "hat",
    "gloves"
  ]);

  renderAvatar(["tShirt", "shorts", "trainers"]);

  assert.equal(elements["avatar-body"].hidden, true);
  assert.equal(elements["avatar-outerwear"].hidden, true);
  assert.equal(elements["avatar-gloves"].hidden, true);
  assert.equal(elements["avatar-headwear"].hidden, true);
});