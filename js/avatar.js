// ---- Imports ----

import {
  avatarBody,
  avatarBase,
  avatarBottom,
  avatarTop,
  avatarFootwear,
  avatarOuterwear,
  avatarGloves,
  avatarHeadwear
} from "./elements.js";

import avatarOutfits from "../config/avatar-outfits.json" with { type: "json" };

import avatarAssets from "../config/avatar-assets.json" with { type: "json" };


// ---- Outfit selection ----

// Select the first matching outfit from the configuration
function getBodySprite(clothingItems) {
  const matchingOutfit = avatarOutfits.find(outfit =>
    outfit.items.some(item => clothingItems.includes(item))
  );

  return matchingOutfit?.spriteIndex ?? 4;
}

// Select a compatible asset for a given clothing slot
function getWearableAsset(slot, clothingItems) {
  return avatarAssets.find(asset =>
    asset.slot === slot &&
    clothingItems.includes(asset.item)
  );
}


// ---- Sprite positioning ----

// Convert a sprite index into a position on any sprite sheet
function getSpritePosition(spriteIndex, columns, rows) {
  const column = spriteIndex % columns;
  const row = Math.floor(spriteIndex / columns);

  const horizontal = columns > 1
    ? column / (columns - 1) * 100
    : 0;

  const vertical = rows > 1
    ? row / (rows - 1) * 100
    : 0;

  return `${horizontal}% ${vertical}%`;
}


// ---- Asset rendering ----

// Apply the configured artwork and placement to a clothing slot
function renderWearable(element, asset) {
  if (!asset) {
    element.hidden = true;
    return;
  }

  element.style.backgroundImage = `url("${asset.image}")`;

  element.style.backgroundSize =
    `${asset.sheet.columns * 100}% ${asset.sheet.rows * 100}%`;

  element.style.backgroundPosition = getSpritePosition(
    asset.sheet.index,
    asset.sheet.columns,
    asset.sheet.rows
  );

  element.style.width = `${asset.placement.width}%`;
  element.style.height =
  asset.placement.height === undefined
    ? ""
    : `${asset.placement.height}%`;
  element.style.left = `${asset.placement.left}%`;
  element.style.top = `${asset.placement.top}%`;

  element.hidden = false;
}

// ---- Modular outfit rendering ----

// Assemble an outfit when all required assets are available
function renderModularOutfit(clothingItems, headwear) {
  const base = avatarAssets.find(asset =>
    asset.slot === "base"
  );

  // Required clothing layers
  const bottom = getWearableAsset("bottom", clothingItems);
  const top = getWearableAsset("top", clothingItems);
  const footwear = getWearableAsset("footwear", clothingItems);

  // Optional clothing layers
  const outerwear = getWearableAsset("outerwear", clothingItems);
  const gloves = getWearableAsset("gloves", clothingItems);

  const requiredAssets = [bottom, top, footwear];

  const selectedAssets = [
    ...requiredAssets,
    outerwear,
    gloves,
    headwear
  ].filter(Boolean);

  // Check whether every recommended garment can be rendered
  const canRender =
    Boolean(base) &&
    requiredAssets.every(Boolean) &&
    clothingItems.every(item =>
      selectedAssets.some(asset => asset.item === item)
    );

  renderWearable(avatarBase, canRender ? base : null);
  renderWearable(avatarBottom, canRender ? bottom : null);
  renderWearable(avatarTop, canRender ? top : null);
  renderWearable(avatarFootwear, canRender ? footwear : null);
  renderWearable(avatarOuterwear, canRender ? outerwear : null);
  renderWearable(avatarGloves, canRender ? gloves : null);

  return canRender;
}

// ---- Avatar rendering ----

// Display clothing layers based on the recommended items
export function renderAvatar(clothingItems) {
  const headwear =
    getWearableAsset("headwear", clothingItems);

  const usesModularOutfit =
    renderModularOutfit(clothingItems, headwear);

  // Fall back to the original body artwork if needed
  avatarBody.hidden = usesModularOutfit;

  if (!usesModularOutfit) {
    const spriteIndex = getBodySprite(clothingItems);

    avatarBody.style.backgroundPosition =
      getSpritePosition(spriteIndex, 3, 2);
  }

  renderWearable(avatarHeadwear, headwear);
}