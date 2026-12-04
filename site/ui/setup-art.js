// The drawing at the top of each setup card (H-007): where the setup sits and what it powers. Each has
// a light and a dark version, made by tools/images.mjs from the masters in art/setups/. The alt text
// says what the drawing shows, which the card's summary doesn't (G15).
import { h } from './dom.js';

/** @typedef {import('../domain/setups.js').SetupType} SetupType */

// Every drawing is cropped to the same box, so they share one pixel size (tools/images.mjs prints it).
const WIDTH = 800;
const HEIGHT = 402;

const ALT = /** @satisfies {Readonly<Record<SetupType, string>>} */ ({
  'rav4-outlet': 'An SUV parked by the house with its hatch open, and an extension cord from the car to the fridge. The fridge has power. The lamp and the central air do not.',
  portable: 'A portable power station on the kitchen floor, plugged into the fridge with a short cord. The fridge has power. The lamp and the central air do not.',
  'portable-transfer': 'A large battery on wheels in the kitchen, cabled to a switch beside the breaker panel. The fridge and the lamp have power. The central air does not.',
  'essential-battery': 'A battery on the outside wall, cabled through the wall to a switch beside the breaker panel. The fridge and the lamp have power. The central air does not.',
  'whole-home-battery': 'Two batteries on a pad against the outside wall, cabled to a switch beside the breaker panel. The fridge, the lamp and the central air all have power.',
  'three-home-batteries': 'Three batteries on a pad against the outside wall, cabled to a switch beside the breaker panel. The fridge, the lamp and the central air all have power.',
  'standby-generator': 'A generator on a pad outside the house, fed by the gas line and cabled to a switch beside the breaker panel. The fridge, the lamp and the central air all have power.',
});

/** @param {SetupType} type */
export function setupArt(type) {
  const file = `img/setups/${type}`;
  return h('picture', { class: 'art' },
    h('source', { srcset: `${file}-dark.webp`, media: '(prefers-color-scheme: dark)' }),
    h('img', { src: `${file}-light.webp`, alt: ALT[type], width: String(WIDTH), height: String(HEIGHT), loading: 'lazy', decoding: 'async' }));
}
