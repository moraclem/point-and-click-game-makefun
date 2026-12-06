// The one painted scene: every hotspot, where it sits, where Pip stands to use it,
// and what the cursor says about it. Hotspots are circles in scene coordinates
// (the canvas is laid out at 1280 x 800 and scaled to the window).
export const HOTSPOTS = [
  {
    id: 'lantern',
    label: 'the brass lantern',
    x: 920, y: 372, r: 78,
    standX: 800, standY: 648,
    verb: 'Use',
    hint: 'The lantern on the table — cold and dark.',
  },
  {
    id: 'oilcan',
    label: 'the oil can',
    x: 1172, y: 196, r: 52,
    standX: 1060, standY: 648,
    verb: 'Take',
    hint: 'A brass oil can on the shelf, still half full.',
  },
  {
    id: 'matches',
    label: 'the matches',
    x: 128, y: 322, r: 46,
    standX: 240, standY: 648,
    verb: 'Take',
    hint: 'A box of matches in the old coat pocket.',
  },
  {
    id: 'cat',
    label: 'Biscuit the cat',
    x: 372, y: 652, r: 92,
    standX: 520, standY: 648,
    verb: 'Talk',
    hint: 'Biscuit the cat.',
  },
  {
    id: 'window',
    label: 'the storm window',
    x: 540, y: 238, r: 148,
    standX: 540, standY: 648,
    verb: 'Look',
    hint: 'Rain on the glass. A ship is out there, somewhere in the dark.',
  },
  {
    id: 'door',
    label: 'the lamp-room door',
    x: 150, y: 470, r: 84,
    standX: 300, standY: 648,
    verb: 'Look',
    hint: 'The door up to the lamp room. The lamp itself is down here tonight.',
  },
];

/** The hotspot whose circle holds scene point (x, y), or null. */
export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
  }
  return null;
}

/** The verb the cursor shows for a hotspot, given what Pip is carrying. */
export function cursorVerb(state, spot) {
  if (spot.id === 'lantern' && state.selected !== null) {
    const item = state.inventory[state.selected];
    if (item === 'oil') return 'Pour oil on the lantern';
    if (item === 'matches') return 'Strike a match for the lantern';
  }
  if (spot.id === 'oilcan' && state.flags.oilTaken) return 'Oil can (taken)';
  if (spot.id === 'matches' && state.flags.matchesTaken) return 'Matches (taken)';
  return `${spot.verb} ${spot.label}`;
}
