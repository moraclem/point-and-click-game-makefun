// The game's state: one plain object, created fresh for a new game and for every
// staged screenshot. Nothing here touches the network, cookies or storage.
export const WALK_SPEED = 300;
export const FLOOR_Y = 648;

export function createState() {
  return {
    time: 0,
    // Pip, the apprentice keeper. He walks along the floor to wherever you click.
    pip: { x: 640, y: FLOOR_Y, targetX: 640, walking: false, face: 1, bob: 0 },
    // The puzzle chain, in story order: oil, then matches, then the lamp.
    flags: {
      oilTaken: false,
      matchesTaken: false,
      oilIn: false,
      lit: false,
      won: false,
      winAt: 0,
      doorHinted: false,
      windowLooked: false,
    },
    // Inventory holds item ids in the order they were picked up: 'oil', 'matches'.
    inventory: [],
    selected: null,
    narration: 'Rain hammers the shutters. Somewhere out there, a ship is looking for our light.',
    catLine: "Mrrp. The lamp's out, Pip. And there's a ship out there in the dark.",
    catStage: 0,
    hover: null,
    focusIndex: 0,
    // An action Pip must walk to first: { hotspotId }.
    pending: null,
    // Which hotspot just answered, and how long its flash lasts.
    flashId: null,
    flashT: 0,
    // A click that missed every hotspot: Pip still walks there.
    walkOnly: false,
    // Deterministic rain, so a staged screenshot is the same every time.
    rain: makeRain(),
    won: false,
  };
}

function makeRain() {
  // A tiny seeded generator: the same drops every run, so screenshots never flicker.
  let seed = 20261206;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const drops = [];
  for (let i = 0; i < 46; i += 1) {
    drops.push({ x: 380 + next() * 320, y: 80 + next() * 320, len: 14 + next() * 18, speed: 260 + next() * 160 });
  }
  return drops;
}

/** Reset the state in place, for Play again. */
export function resetState(state) {
  const fresh = createState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}
