// shots.js — deterministic poses for the screenshots. Each pose freezes the
// scene clock and puts the game in a real, reachable state, so a screenshot
// is a render of the game's own code at a fixed moment, identical on every
// run. The poses mirror what a player actually sees: the title, mid-game
// with two objects in the satchel, the lamp lit, and the ending.

export const SHOTS = ['title', 'play', 'lamp', 'win'];

function pose(game, setup) {
  game.reset();
  game.frozen = true;
  game.t = 2.4;
  setup(game);
}

/** Puts `game` into the named pose. Unknown names leave the title up. */
export function applyShot(game, name) {
  if (name === 'play') {
    pose(game, (g) => {
      g.phase = 'play';
      g.keyTaken = true;
      g.cabinetOpen = true;
      g.matchesTaken = true;
      g.oilTaken = true;
      g.items = [{ id: 'key' }, { id: 'oil' }, { id: 'matches' }];
      g.hoverId = 'lamp';
      g.setLine('Oil can, matches, key — everything I need. The great lamp is waiting.');
    });
    return;
  }
  if (name === 'lamp') {
    pose(game, (g) => {
      g.phase = 'play';
      g.keyTaken = true;
      g.cabinetOpen = true;
      g.matchesTaken = true;
      g.oilTaken = true;
      g.oiled = true;
      g.lit = true;
      g.items = [{ id: 'key' }, { id: 'oil' }, { id: 'matches' }];
      g.setLine('The match catches — and the great lamp wakes up.');
    });
    return;
  }
  if (name === 'win') {
    pose(game, (g) => {
      g.phase = 'won';
      g.keyTaken = true;
      g.cabinetOpen = true;
      g.matchesTaken = true;
      g.oilTaken = true;
      g.oiled = true;
      g.lit = true;
      g.items = [{ id: 'key' }, { id: 'oil' }, { id: 'matches' }];
      g.setLine('The light is lit. The ships will find their way home.');
    });
    return;
  }
  // 'title' and anything else: the opening screen over the dark room.
  pose(game, (g) => {
    g.phase = 'title';
    g.setLine('');
  });
}
