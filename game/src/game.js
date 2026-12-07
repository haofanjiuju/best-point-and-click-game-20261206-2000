// game.js — the game itself: state, the puzzle chain, hotspot clicks, the
// dialogue queue, the inventory, and the render order. The scene painter,
// the character painter and the UI painter all hang off this one object.

import { HOTSPOTS, drawScene, hotspotAt } from './scene.js';
import { drawCat, drawKeeper } from './character.js';
import { UI, drawDialogueBar, drawEnding, drawInventory, drawObjective, drawTitle, drawTooltip } from './ui.js';
import { SoundEngine } from './audio.js';

const TYPE_SPEED = 42; // dialogue characters per second

const STORM_LINES = [
  'Rain lashes the glass. Somewhere out there, the ships are coming in.',
  'A wave breaks over the rocks below. The lamp has to be lit — soon.',
  'Lightning, far off. The storm is not waiting for anyone tonight.',
];

const CAT_LINES = [
  'Mackerel does not move. Mackerel has earned this nap.',
  'A sleepy mrrp. The cat approves of your priorities, probably.',
  'You scratch behind her ear. The lighthouse can wait ten seconds.',
];

const LOG_LINES = [
  '"Nov 12 — Gale from the nor’east. Lamp trimmed at dusk. Mackerel stole my supper."',
  '"Nov 28 — A ship signalled twice and went on. The light is the whole job."',
  '"Dec 6 — If the lamp ever goes out: key, cabinet, oil, match. In that order."',
];

const PAINTING_LINES = [
  'A painting of this very lighthouse, on a kinder day than this one.',
  'Great-Gran Maren painted it, the year the lamp was first lit.',
];

const LANTERN_LINES = [
  'The hanging lantern sways with the storm. Its flame is small, but steady.',
  'A brave little flame. Pity it cannot do the great lamp’s job.',
];

const WREN_HINTS = [
  'Wren taps her chin. "Key first, I think. It hangs by the window."',
  'Wren frowns at the cabinet. "That keyhole is shaped like a tiny anchor."',
  'Wren hefts the oil can. "The lamp drinks oil. Let’s pour."',
  'Wren strikes a match between her fingers. "Steady now…"',
];

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = new SoundEngine();
    this.mouse = { x: -1, y: -1 };
    this.hoverId = null;
    this.hoverSlot = -1;
    this.reset();
  }

  reset() {
    this.phase = 'title'; // 'title' | 'play' | 'won'
    this.t = 0;
    this.frozen = false;
    this.keyTaken = false;
    this.cabinetOpen = false;
    this.matchesTaken = false;
    this.oilTaken = false;
    this.oiled = false;
    this.lit = false;
    this.items = [];
    this.selected = -1;
    this.winAt = null;
    this.petted = 0;
    this.cycle = { storm: 0, cat: 0, log: 0, painting: 0, lantern: 0 };
    this.line = { speaker: 'Wren', text: '', shown: 0, done: true, hasMore: false };
    this.queue = [];
    this.lastFlash = false;
  }

  // ---- dialogue ----

  say(text, speaker = 'Wren') {
    this.queue.push({ speaker, text });
    if (this.line.done && this.queue.length === 1) this._nextLine();
  }

  _nextLine() {
    const next = this.queue.shift();
    if (!next) {
      this.line.hasMore = false;
      return;
    }
    this.line = { speaker: next.speaker, text: next.text, shown: 0, done: false, hasMore: this.queue.length > 0 };
  }

  /** For screenshot poses: put a finished line on screen at once. */
  setLine(text, speaker = 'Wren') {
    this.queue = [];
    this.line = { speaker, text, shown: text.length, done: true, hasMore: false };
  }

  advanceDialogue() {
    if (!this.line.done) {
      this.line.shown = this.line.text.length;
      this.line.done = true;
      return;
    }
    if (this.queue.length > 0) this._nextLine();
  }

  // ---- inventory ----

  hasItem(id) {
    return this.items.some((it) => it.id === id);
  }

  addItem(id) {
    if (!this.hasItem(id) && this.items.length < 3) this.items.push({ id });
  }

  // ---- objectives ----

  objectiveSteps() {
    return [
      { label: 'key', done: this.keyTaken },
      { label: 'cabinet', done: this.cabinetOpen },
      { label: 'oil', done: this.oiled },
      { label: 'light', done: this.lit },
    ];
  }

  hintId() {
    if (this.lit || this.phase !== 'play') return null;
    if (!this.keyTaken) return 'keyhook';
    if (!this.cabinetOpen) return 'cabinet';
    if (!this.matchesTaken) return 'matches';
    if (!this.oilTaken) return 'oilcan';
    return 'lamp';
  }

  /** Hotspots that can be clicked right now, in topmost-first order. */
  activeHotspots() {
    const ids = ['lamp', 'wren', 'keyhook', 'cat', 'logbook', 'window', 'painting', 'lantern', 'cabinet'];
    if (this.cabinetOpen) {
      if (!this.matchesTaken) ids.unshift('matches');
      if (!this.oilTaken) ids.unshift('oilcan');
    }
    if (this.keyTaken) ids.splice(ids.indexOf('keyhook'), 1);
    return ids;
  }

  hotspotAtPoint(x, y) {
    for (const id of this.activeHotspots()) {
      if (hotspotAt(id, x, y)) return id;
    }
    return null;
  }

  // ---- input ----

  start() {
    if (this.phase !== 'title') return;
    this.phase = 'play';
    this.sound.unlock();
    this.say('The lamp’s gone out, the storm’s getting worse — and the ships are coming in. First: the brass key.');
  }

  clickAt(x, y) {
    this.sound.unlock();
    if (this.phase === 'title') {
      this.start();
      return;
    }
    if (this.phase === 'won') {
      this.reset();
      this.phase = 'play';
      this.say('A new night, a new storm. The lamp is dark again — but now I know the way.');
      return;
    }

    // Inventory strip: select / deselect an item.
    if (y >= UI.inventoryY) {
      const slot = UI.slotsX.findIndex((sx) => x >= sx && x <= sx + UI.slotSize);
      if (slot >= 0 && this.items[slot]) {
        this.selected = this.selected === slot ? -1 : slot;
        this.sound.click();
      } else {
        this.selected = -1;
      }
      return;
    }
    // Dialogue bar: advance the line.
    if (y >= UI.dialogueY) {
      this.advanceDialogue();
      return;
    }

    const id = this.hotspotAtPoint(x, y);
    if (!id) {
      this.selected = -1;
      return;
    }
    this.sound.click();
    this._useHotspot(id);
  }

  _useHotspot(id) {
    const selectedItem = this.selected >= 0 ? this.items[this.selected]?.id : null;

    if (id === 'keyhook') {
      if (this.keyTaken) return;
      this.keyTaken = true;
      this.addItem('key');
      this.sound.pickup();
      this.say('The brass key — still warm from the hook. The cabinet’s keyhole is shaped like a tiny anchor.');
      return;
    }

    if (id === 'cabinet') {
      if (this.cabinetOpen) {
        this.say('Empty now, except for dust and the smell of old oil.');
        return;
      }
      if (selectedItem === 'key' || this.hasItem('key')) {
        this.cabinetOpen = true;
        this.selected = -1;
        this.sound.clunk();
        this.say('The key turns. Inside: a box of matches and a brass oil can.');
      } else {
        this.say('Locked fast. The keyhole glints — shaped like a tiny anchor. A brass key would fit.');
      }
      return;
    }

    if (id === 'matches') {
      this.matchesTaken = true;
      this.addItem('matches');
      this.sound.pickup();
      this.say('Matches — dry, praise the lighthouse. One good strike is all I need.');
      return;
    }

    if (id === 'oilcan') {
      this.oilTaken = true;
      this.addItem('oil');
      this.sound.pickup();
      this.say('The oil can — half full, and heavy enough to matter.');
      return;
    }

    if (id === 'lamp') {
      if (this.lit) {
        this.say('It burns steady and bright — the beam is sweeping the sea.');
        return;
      }
      if (selectedItem === 'matches' && !this.oiled) {
        this.say('A match would only waste itself — the lamp needs oil first.');
        return;
      }
      if (!this.oiled) {
        if (this.hasItem('oil')) {
          this.oiled = true;
          this.selected = -1;
          this.sound.pour();
          this.say('The reservoir glugs full of oil. Now it needs a flame.');
        } else {
          this.say('The reservoir is dry as a bone. It needs oil — the cabinet might hold some.');
        }
        return;
      }
      if (this.hasItem('matches')) {
        this.lit = true;
        this.selected = -1;
        this.sound.strike();
        this.sound.lampLit();
        this.winAt = this.t + 1.6;
        this.say('The match catches — and the great lamp wakes up.');
      } else {
        this.say('The lamp is oiled and ready. Now I need a flame — where are the matches?');
      }
      return;
    }

    if (id === 'window') {
      this.say(STORM_LINES[this.cycle.storm++ % STORM_LINES.length]);
      return;
    }
    if (id === 'cat') {
      this.sound.meow();
      this.petted = 1.4;
      this.say(CAT_LINES[this.cycle.cat++ % CAT_LINES.length]);
      return;
    }
    if (id === 'logbook') {
      this.say(LOG_LINES[this.cycle.log++ % LOG_LINES.length], 'Logbook');
      return;
    }
    if (id === 'painting') {
      this.say(PAINTING_LINES[this.cycle.painting++ % PAINTING_LINES.length]);
      return;
    }
    if (id === 'lantern') {
      this.say(LANTERN_LINES[this.cycle.lantern++ % LANTERN_LINES.length]);
      return;
    }
    if (id === 'wren') {
      const step = !this.keyTaken ? 0 : !this.cabinetOpen ? 1 : !this.oiled ? 2 : 3;
      this.say(WREN_HINTS[step]);
    }
  }

  hoverAt(x, y) {
    this.mouse = { x, y };
    if (this.phase !== 'play') {
      this.hoverId = null;
      this.hoverSlot = -1;
      return;
    }
    if (y >= UI.inventoryY) {
      this.hoverSlot = UI.slotsX.findIndex((sx) => x >= sx && x <= sx + UI.slotSize);
      this.hoverId = null;
      return;
    }
    this.hoverSlot = -1;
    this.hoverId = y < UI.dialogueY ? this.hotspotAtPoint(x, y) : null;
  }

  key(keyName) {
    if (keyName === 'm' || keyName === 'M') {
      const muted = this.sound.toggleMute();
      this.say(muted ? 'Sound off. The storm keeps its own counsel.' : 'Sound on. The rain, the sea, the lamp.');
      return;
    }
    if (keyName === 'Escape') {
      this.selected = -1;
      return;
    }
    const n = Number.parseInt(keyName, 10);
    if (n >= 1 && n <= 3 && this.items[n - 1]) {
      this.selected = this.selected === n - 1 ? -1 : n - 1;
      this.sound.click();
    }
  }

  // ---- update & render ----

  update(dt) {
    if (!this.frozen) this.t += dt;
    if (this.petted > 0) this.petted = Math.max(0, this.petted - dt);
    if (!this.line.done) {
      this.line.shown = Math.min(this.line.text.length, this.line.shown + dt * TYPE_SPEED);
      if (this.line.shown >= this.line.text.length) {
        this.line.done = true;
        this.line.hasMore = this.queue.length > 0;
      }
    } else if (this.line.hasMore && this.queue.length > 0) {
      this._nextLine();
    }
    // Distant thunder when a lightning flash begins.
    const flashing = this.t % 9 < 0.12;
    if (flashing && !this.lastFlash && this.phase === 'play' && !this.frozen) this.sound.thunder();
    this.lastFlash = flashing;
    if (this.winAt !== null && this.t >= this.winAt) {
      this.winAt = null;
      this.phase = 'won';
      this.sound.fanfare();
    }
  }

  render() {
    const ctx = this.ctx;
    const t = this.t;
    const state = {
      lit: this.lit,
      oiled: this.oiled,
      cabinetOpen: this.cabinetOpen,
      keyTaken: this.keyTaken,
      matchesTaken: this.matchesTaken,
      oilTaken: this.oilTaken,
    };
    drawScene(ctx, state, t, this.hoverId, this.hintId());
    drawCat(ctx, 640, 606, t, this.petted);
    const speaking = !this.line.done;
    drawKeeper(ctx, 1066, 640, t, -1, speaking);

    const line = {
      speaker: this.line.speaker,
      text: this.line.text.slice(0, Math.floor(this.line.shown)),
      done: this.line.done,
      hasMore: this.line.hasMore || this.queue.length > 0,
    };
    drawDialogueBar(ctx, line, t);
    drawInventory(ctx, this.items, this.selected, this.hoverSlot);
    if (this.phase === 'play') drawObjective(ctx, this.objectiveSteps());
    if (this.phase === 'play' && this.hoverId && this.mouse.x >= 0) {
      const h = HOTSPOTS[this.hoverId];
      if (h) drawTooltip(ctx, this.mouse.x, this.mouse.y, h.label);
    }
    if (this.phase === 'title') drawTitle(ctx, t);
    if (this.phase === 'won') drawEnding(ctx, t);
  }
}
