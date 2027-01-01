// ---- Imports ----

import {
  avatarBody,
  avatarHat,
  avatarHood
} from "./elements.js";

import avatarOutfits from "../config/avatar-outfits.json" with { type: "json" };


// ---- Outfit selection ----

// Select the first matching outfit from the configuration
function getBodySprite(clothingItems) {
  const matchingOutfit = avatarOutfits.find(outfit =>
    outfit.items.some(item => clothingItems.includes(item))
  );

  return matchingOutfit?.spriteIndex ?? 4;
}


// ---- Sprite positioning ----

// Convert a sprite index into a position on the body sprite sheet
function getBodySpritePosition(spriteIndex) {
  const column = spriteIndex % 3;
  const row = Math.floor(spriteIndex / 3);

  return `${column * 50}% ${row * 100}%`;
}


// ---- Avatar rendering ----

// Display clothing layers based on the recommended items
export function renderAvatar(clothingItems) {
  const spriteIndex = getBodySprite(clothingItems);

  avatarBody.style.backgroundPosition =
    getBodySpritePosition(spriteIndex);

  // Prioritise the rain hood over the winter hat
  const showHood = clothingItems.includes("waterproofLayer");
  const showHat = clothingItems.includes("hat") && !showHood;

  avatarHood.hidden = !showHood;
  avatarHat.hidden = !showHat;
}