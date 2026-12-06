// The inventory strip along the bottom of the scene: two slots, both objects
// usable in the story. Click a slot (or press 1 / 2) to carry that item in hand.
export const INVENTORY_ITEMS = {
  oil: { name: 'Oil can', blurb: 'Half full of lamp oil.' },
  matches: { name: 'Matches', blurb: 'Dry heads, damp box.' },
};

export const STRIP = { x: 24, y: 730, slot: 96, gap: 14, height: 62 };

/** The screen rect of inventory slot `index` (scene coordinates). */
export function slotRect(index) {
  return {
    x: STRIP.x + index * (STRIP.slot + STRIP.gap),
    y: STRIP.y,
    w: STRIP.slot,
    h: STRIP.height,
  };
}

/** Which inventory slot holds scene point (x, y), or -1. */
export function slotAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

/** Carry item `index` in hand (or put it away when it is already carried). */
export function toggleSelect(state, index) {
  state.selected = state.selected === index ? null : index;
}

/** The win banner's Play again button, in scene coordinates. */
export const PLAY_AGAIN = { x: 540, y: 584, w: 200, h: 56 };

export function playAgainAt(x, y) {
  return (
    x >= PLAY_AGAIN.x && x <= PLAY_AGAIN.x + PLAY_AGAIN.w &&
    y >= PLAY_AGAIN.y && y <= PLAY_AGAIN.y + PLAY_AGAIN.h
  );
}
