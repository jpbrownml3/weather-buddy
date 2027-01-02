// ---- Imports ----

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

import avatarAssets from "../config/avatar-assets.json" with { type: "json" };
import clothingLabels from "../config/clothing.json" with { type: "json" };


// ---- Asset catalogue tests ----

test("All avatar asset IDs are unique", () => {
  const ids = avatarAssets.map(asset => asset.id);

  assert.equal(new Set(ids).size, ids.length);
});

test("Every clothing item has an associated asset", () => {
  for (const item of Object.keys(clothingLabels)) {
    assert.ok(
      avatarAssets.some(asset => asset.item === item),
      `Missing asset for clothing item: ${item}`
    );
  }
});

test("All assets reference an existing image and valid sprite", () => {
  for (const asset of avatarAssets) {
    const imagePath = new URL(
      `../${asset.image}`,
      import.meta.url
    );

    assert.ok(
      existsSync(imagePath),
      `Missing image: ${asset.image}`
    );

    const { columns, rows, index } = asset.sheet;

    assert.ok(Number.isInteger(columns) && columns > 0);
    assert.ok(Number.isInteger(rows) && rows > 0);

    assert.ok(
      Number.isInteger(index) &&
      index >= 0 &&
      index < columns * rows,
      `Invalid sprite index for ${asset.id}`
    );
  }
});