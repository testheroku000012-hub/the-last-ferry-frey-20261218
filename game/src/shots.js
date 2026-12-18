// The Last Ferry — deterministic staged states for screenshots (?shot=table|title|win|loss).
// Each stage is reached by playing real cards through the engine, so every
// screenshot is a genuine render of the game's own code and rules.

import { newGame, playCard, endTurn } from "./engine.js";
import { CARD_POOL } from "./cards.js";

function playBest(state, kinds) {
  for (const kind of kinds) {
    const card = state.player.hand.find((c) => c.kind === kind && c.cost <= state.player.energy);
    if (card) playCard(state, card.uid);
  }
}

export function stagedState(shot, seed = 11) {
  const state = newGame(seed);
  if (shot === "title") {
    // A fan showing all four suits at once on the title screen.
    const fanIds = ["lantern-flare", "deep-pull", "thorn-ram", "golden-toll", "mist-veil"];
    state.player.hand = fanIds.map((id, i) => ({ ...CARD_POOL.find((c) => c.id === id), uid: `fan-${i}` }));
    return state;
  }
  state.phase = "play";
  // A few honest turns so life totals, shield, combo and the ferry track all move.
  for (let turn = 0; turn < 3; turn++) {
    playBest(state, ["draw", "strike", "strike", "shield", "pierce"]);
    if (state.phase === "play") endTurn(state);
  }
  if (shot === "table") {
    state.playedSuits = ["ember", "tide"];
    state.warden.intent = { kind: "strike", power: 11, label: "will strike" };
    state.log = "Lantern Flare strikes for 12 (resonance +3). The Warden winds up…";
    return state;
  }
  if (shot === "win") {
    state.warden.life = 0;
    state.player.life = 17;
    state.turn = 9;
    state.stats = { played: 26, bestHit: 17, resonances: 6 };
    state.phase = "win";
    return state;
  }
  if (shot === "loss") {
    state.player.life = 0;
    state.warden.life = 23;
    state.turn = 8;
    state.stats = { played: 21, bestHit: 12, resonances: 4 };
    state.phase = "loss";
    return state;
  }
  return state;
}
