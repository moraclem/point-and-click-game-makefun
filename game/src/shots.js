// The staged scenes behind ?shot=cover|puzzle|dialogue|win. Each one sets the real
// game state to a moment a player can reach, then freezes the clock, so the frame
// is what a short game really looks like and is the same every time.

function giveItem(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

/**
 * Set `state` to the named scene and return the frozen time to render at.
 * cover: both items pocketed, matches in hand, Pip at the lantern, Biscuit
 * talking — the complete game in one frame. puzzle: the oil is in, the wick
 * waits for a flame. dialogue: Pip beside Biscuit, mid-conversation. win:
 * the lamp is lit and the ship turns for home.
 */
export function stageShot(name, state) {
  state.time = 1.4;
  if (name === 'puzzle') {
    giveItem(state, 'oil');
    giveItem(state, 'matches');
    state.selected = 1;
    state.flags.oilTaken = true;
    state.flags.matchesTaken = true;
    state.flags.oilIn = true;
    state.catStage = 2;
    state.catLine = 'It smells of oil now. One spark, Pip. One spark and we are keepers again.';
    state.narration = 'You pour the oil into the lantern. The wick drinks it up, dark and ready.';
    state.pip.x = 800;
    state.pip.targetX = 800;
    state.hover = 'lantern';
    return 1.4;
  }
  if (name === 'dialogue') {
    giveItem(state, 'oil');
    state.flags.oilTaken = true;
    state.catStage = 1;
    state.catLine = "Don't dawdle, Pip. The oil can's on the shelf, where it's always been.";
    state.narration = 'Biscuit watches you with his one good eye, and says his piece.';
    state.pip.x = 520;
    state.pip.targetX = 520;
    state.hover = 'cat';
    return 1.4;
  }
  if (name === 'win') {
    giveItem(state, 'oil');
    giveItem(state, 'matches');
    state.flags.oilTaken = true;
    state.flags.matchesTaken = true;
    state.flags.oilIn = true;
    state.flags.lit = true;
    state.flags.won = true;
    state.flags.winAt = 0;
    state.catStage = 3;
    state.catLine = "There she blows! The ship sees us. You're a keeper now, Pip. A real one.";
    state.narration = 'The light sweeps the sea. Out in the storm, the ship turns for home.';
    state.pip.x = 800;
    state.pip.targetX = 800;
    state.time = 2.6;
    return 2.6;
  }
  // cover (the default): the complete game at its best.
  giveItem(state, 'oil');
  giveItem(state, 'matches');
  state.selected = 1;
  state.flags.oilTaken = true;
  state.flags.matchesTaken = true;
  state.catStage = 1;
  state.catLine = "Mrrp. The lamp's out, Pip. And there's a ship out there in the dark.";
  state.narration = 'Rain hammers the shutters. Somewhere out there, a ship is looking for our light.';
  state.pip.x = 800;
  state.pip.targetX = 800;
  state.hover = 'lantern';
  return 1.4;
}
