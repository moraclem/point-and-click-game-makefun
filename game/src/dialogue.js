// Everything anybody says: Biscuit the cat's lines, which change as he watches what
// Pip does (the NPC remembers), and the story replies to the player's tries.
// Biscuit's stage moves forward with the puzzle, never backward.
export const CAT_LINES = [
  // 0 — the lamp is out, nothing done yet.
  "Mrrp. The lamp's out, Pip. And there's a ship out there in the dark.",
  // 1 — the oil can is in Pip's pocket.
  'Oil! Good. A lamp drinks before it shines, same as me and milk.',
  // 2 — the oil is in the lantern, waiting for a flame.
  'It smells of oil now. One spark, Pip. One spark and we are keepers again.',
  // 3 — the lamp is lit, the ship is turning home.
  "There she blows! The ship sees us. You're a keeper now, Pip. A real one.",
];

export const CAT_TALK = [
  "Mrrp. The lamp's out, Pip. And there's a ship out there in the dark.",
  "Don't dawdle, Pip. The oil can's on the shelf, where it's always been.",
  'Oil in the lamp, Pip. Then a match. I have watched keepers do this for nine lives.',
  "The light's back, Pip. The ship turns for home. Now — milk, if you please.",
];

export const NARRATION = {
  takeOil: 'You take the oil can. It sloshes, half full — enough for one long night.',
  takeMatches: 'You pocket the matches. The box is damp at the corners, but the heads are dry.',
  pourOil: 'You pour the oil into the lantern. The wick drinks it up, dark and ready.',
  lightLamp: 'The match catches. The wick takes — and the lantern blooms gold.',
  win: 'The light sweeps the sea. Out in the storm, the ship turns for home.',
  matchesTooSoon: 'The wick is dry as old rope. A match now would only smoke. It needs oil first.',
  oilAlready: 'The lantern is full of oil already. It is waiting for a flame.',
  lanternCold: 'The lantern is cold and dark. It needs oil — and then a flame.',
  lanternDone: 'The lantern burns bright and steady. The best light on this coast.',
  oilOnCat: 'Biscuit bats the oil can away with one paw. "Not on the fur, Pip."',
  matchesOnCat: 'You strike a match near Biscuit. He gives you the slow blink of doom. "Put that out."',
  oilOnWindow: 'You hold the oil can up to the window. The storm does not want oil.',
  matchesOnWindow: 'A match against the rain? The glass fogs. The ship is still out there.',
  oilOnDoor: 'You oil the door hinges. They stop squeaking. The lamp stays dark, though.',
  matchesOnDoor: 'You hold a match to the door. It is just a door, Pip.',
  oilOnMatches: 'You cannot pour oil on the matches. Well — you could, but then nothing would light.',
  matchesOnOil: 'You cannot light the oil can. That would be a very short game.',
  talkCat: 'Biscuit watches you with his one good eye, and says his piece.',
  lookWindow: 'Through the rain: a ship, riding low, feeling for the rocks. It needs the light.',
  lookWindowLit: 'Through the rain: the ship, turning toward the light, safe at last.',
  lookDoor: 'The stairs wind up to the lamp room. The lamp itself sits on the table tonight.',
  walkTo: 'Pip hurries over.',
};

export function catLineFor(stage) {
  return CAT_LINES[Math.min(stage, CAT_LINES.length - 1)];
}

export function catTalkFor(stage) {
  return CAT_TALK[Math.min(stage, CAT_TALK.length - 1)];
}
