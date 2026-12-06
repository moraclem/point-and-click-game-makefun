// The puzzle chain, solved from the story, not by combining everything with
// everything: oil first, then a flame, then the light. Every use has a story
// answer, even the wrong ones, so a click never feels dead.
import { NARRATION, catLineFor, catTalkFor } from './dialogue.js';

function setCatStage(state, stage) {
  if (stage > state.catStage) {
    state.catStage = stage;
    state.catLine = catLineFor(stage);
  }
}

/** Pick an item up into the inventory strip. */
function takeItem(state, item, line) {
  state.inventory.push(item);
  state.selected = state.inventory.length - 1;
  state.narration = line;
  state.flashId = item === 'oil' ? 'oilcan' : 'matches';
  state.flashT = 0.6;
}

/**
 * Pip has arrived at a hotspot: do what the click meant. `selectedItem` is the
 * inventory item Pip is carrying in hand, or null when he came empty-handed.
 */
export function activateHotspot(state, spot, selectedItem) {
  const f = state.flags;
  switch (spot.id) {
    case 'oilcan': {
      if (f.oilTaken) {
        state.narration = 'The shelf is empty now, except for dust and a spider who owns it.';
      } else {
        f.oilTaken = true;
        takeItem(state, 'oil', NARRATION.takeOil);
        setCatStage(state, 1);
      }
      break;
    }
    case 'matches': {
      if (f.matchesTaken) {
        state.narration = 'The coat pocket is empty now. Just lint and a button.';
      } else {
        f.matchesTaken = true;
        takeItem(state, 'matches', NARRATION.takeMatches);
      }
      break;
    }
    case 'lantern': {
      if (f.lit) {
        state.narration = NARRATION.lanternDone;
      } else if (selectedItem === 'oil') {
        if (f.oilIn) state.narration = NARRATION.oilAlready;
        else {
          f.oilIn = true;
          state.narration = NARRATION.pourOil;
          setCatStage(state, 2);
        }
      } else if (selectedItem === 'matches') {
        if (!f.oilIn) state.narration = NARRATION.matchesTooSoon;
        else {
          f.lit = true;
          f.won = true;
          f.winAt = state.time;
          state.narration = NARRATION.lightLamp;
          setCatStage(state, 3);
        }
      } else {
        state.narration = NARRATION.lanternCold;
      }
      state.flashId = 'lantern';
      state.flashT = 0.8;
      break;
    }
    case 'cat': {
      state.narration = NARRATION.talkCat;
      state.catLine = catTalkFor(state.catStage);
      state.flashId = 'cat';
      state.flashT = 0.8;
      break;
    }
    case 'window': {
      f.windowLooked = true;
      state.narration = f.lit ? NARRATION.lookWindowLit : NARRATION.lookWindow;
      state.flashId = 'window';
      state.flashT = 0.8;
      break;
    }
    case 'door': {
      f.doorHinted = true;
      state.narration = NARRATION.lookDoor;
      state.flashId = 'door';
      state.flashT = 0.8;
      break;
    }
    default:
      break;
  }
}

/**
 * Using a carried item on a hotspot that is not the lantern: a story answer, so
 * the player learns the chain instead of guessing combinations.
 */
export function useItemOn(state, item, spot) {
  const wrong = {
    'oil:cat': NARRATION.oilOnCat,
    'matches:cat': NARRATION.matchesOnCat,
    'oil:window': NARRATION.oilOnWindow,
    'matches:window': NARRATION.matchesOnWindow,
    'oil:door': NARRATION.oilOnDoor,
    'matches:door': NARRATION.matchesOnDoor,
    'oil:oilcan': NARRATION.oilOnMatches,
    'matches:oilcan': NARRATION.matchesOnOil,
    'oil:matches': NARRATION.oilOnMatches,
    'matches:matches': NARRATION.matchesOnOil,
  };
  const line = wrong[`${item}:${spot.id}`];
  if (line) {
    state.narration = line;
    state.flashId = spot.id;
    state.flashT = 0.6;
    return true;
  }
  return false;
}
