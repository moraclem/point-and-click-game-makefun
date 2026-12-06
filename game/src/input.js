// Mouse and keyboard: every click answers at once — Pip walks, the hotspot
// flashes, and the story line changes. The cursor always says what will happen.
import { HOTSPOTS, hotspotAt, cursorVerb } from './scene.js';
import { slotAt, toggleSelect, playAgainAt } from './inventory.js';
import { activateHotspot, useItemOn } from './puzzles.js';
import { resetState } from './state.js';

export const SCENE_W = 1280;
export const SCENE_H = 800;

/** Convert a pointer event to scene coordinates (the canvas is scaled to fit). */
export function toScene(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / SCENE_W, rect.height / SCENE_H);
  const ox = (rect.width - SCENE_W * scale) / 2;
  const oy = (rect.height - SCENE_H * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

/** Pip walks to a spot, then does `action` when he arrives. */
function walkThenDo(state, x, action) {
  state.pip.targetX = Math.max(60, Math.min(1220, x));
  state.pip.walking = true;
  state.pending = action;
  state.walkOnly = action === null;
}

/** What a click on a hotspot means right now. */
function clickHotspot(state, spot) {
  const selectedItem = state.selected !== null ? state.inventory[state.selected] : null;
  walkThenDo(state, spot.standX, { hotspotId: spot.id, item: selectedItem });
}

/** Handle a click at scene point (x, y). */
export function handleClick(state, canvas, x, y) {
  if (state.flags.won && state.time - state.flags.winAt > 0.9 && playAgainAt(x, y)) {
    resetState(state);
    return;
  }
  if (state.flags.won) return;
  const slot = slotAt(state, x, y);
  if (slot >= 0) {
    toggleSelect(state, slot);
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) {
    clickHotspot(state, spot);
    return;
  }
  // Empty floor: Pip just walks there. No waiting, no dead click.
  if (y > 560) walkThenDo(state, x, null);
}

/** Update the hovered hotspot and the cursor for a pointer at (x, y). */
export function handleHover(state, canvas, x, y) {
  const spot = hotspotAt(x, y);
  state.hover = spot ? spot.id : null;
  const slot = slotAt(state, x, y);
  if (state.flags.won) {
    canvas.style.cursor = playAgainAt(x, y) ? 'pointer' : 'default';
  } else if (slot >= 0) {
    canvas.style.cursor = 'pointer';
  } else if (spot) {
    canvas.style.cursor = 'pointer';
    canvas.title = cursorVerb(state, spot);
  } else {
    canvas.style.cursor = y > 560 ? 'crosshair' : 'default';
    canvas.title = '';
  }
}

/** Keyboard play: Tab cycles hotspots, Enter uses the focused one, 1/2 carry items. */
export function handleKey(state, event) {
  if (event.key === 'Tab') {
    event.preventDefault();
    const dir = event.shiftKey ? -1 : 1;
    state.focusIndex = (state.focusIndex + dir + HOTSPOTS.length) % HOTSPOTS.length;
    state.hover = HOTSPOTS[state.focusIndex].id;
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    const spot = HOTSPOTS[state.focusIndex];
    if (spot && !state.flags.won) clickHotspot(state, spot);
    return;
  }
  if (event.key === '1' || event.key === '2') {
    const index = Number(event.key) - 1;
    if (index < state.inventory.length) toggleSelect(state, index);
    return;
  }
  if (event.key === 'Escape') {
    state.selected = null;
    return;
  }
  if ((event.key === 'r' || event.key === 'R') && state.flags.won) {
    resetState(state);
  }
}

/**
 * Run one tick of Pip's walk. When he arrives at his stand point, the pending
 * action fires — walking and using answer at once, never one without the other.
 */
export function stepWalk(state, dt) {
  const p = state.pip;
  if (!p.walking) return;
  const dx = p.targetX - p.x;
  if (Math.abs(dx) < 4) {
    p.x = p.targetX;
    p.walking = false;
    p.bob = 0;
    const pending = state.pending;
    state.pending = null;
    if (pending) {
      const spot = HOTSPOTS.find((s) => s.id === pending.hotspotId);
      if (spot) {
        if (pending.item && spot.id !== 'lantern') {
          if (!useItemOn(state, pending.item, spot)) activateHotspot(state, spot, pending.item);
        } else {
          activateHotspot(state, spot, pending.item);
        }
      }
    }
    return;
  }
  p.face = dx > 0 ? 1 : -1;
  p.x += Math.sign(dx) * Math.min(Math.abs(dx), 300 * dt);
  p.bob += dt * 10;
}
