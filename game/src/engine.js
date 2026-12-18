// The Last Ferry — pure duel engine: telegraphed Warden intent, resonance combos,
// and a ferry that crosses the river as the Warden takes damage. No DOM in here,
// so the same rules run in the browser and in headless balance simulations.

import { buildDeck } from "./cards.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MAX_LIFE = 30;
export const WARDEN_LIFE = 78;

export function newGame(seed = 7) {
  const rng = mulberry32(seed);
  const state = {
    rng, phase: "title", turn: 1, log: "The Warden bars the far shore.",
    player: { life: MAX_LIFE, shield: 0, energy: 3, hand: [], deck: buildDeck(rng), discard: [] },
    warden: { life: WARDEN_LIFE, shield: 0, intent: null },
    playedSuits: [], lastSuit: null, resonance: 0, prismDone: false,
    stats: { played: 0, bestHit: 0, resonances: 0 },
    floaters: [],
  };
  drawCards(state, 5);
  rollIntent(state);
  return state;
}

export function drawCards(state, count) {
  const p = state.player;
  for (let i = 0; i < count && p.hand.length < 7; i++) {
    if (p.deck.length === 0) {
      p.deck = p.discard.splice(0).sort(() => state.rng() - 0.5);
      if (p.deck.length === 0) break;
    }
    p.hand.push(p.deck.pop());
  }
}

export function rollIntent(state) {
  const t = state.turn;
  const roll = state.rng();
  const scale = Math.min(6, Math.floor(t / 2));
  if (roll < 0.52) state.warden.intent = { kind: "strike", power: 8 + scale + Math.floor(state.rng() * 4), label: "will strike" };
  else if (roll < 0.72) state.warden.intent = { kind: "shield", power: 8 + scale, label: "will raise a shield" };
  else if (roll < 0.88) state.warden.intent = { kind: "drain", power: 4 + Math.floor(scale / 2), label: "will drain you" };
  else state.warden.intent = { kind: "curse", power: 2, label: "will curse your hand" };
}

function hurt(state, who, amount, pierce = false) {
  const target = who === "warden" ? state.warden : state.player;
  let left = amount;
  if (!pierce && target.shield > 0) {
    const blocked = Math.min(target.shield, left);
    target.shield -= blocked; left -= blocked;
  }
  target.life = Math.max(0, target.life - left);
  state.floaters.push({ who, text: left > 0 ? `-${left}` : "BLOCKED", id: Date.now() + Math.random() });
  return left;
}

export function resonanceBonus(state, card) {
  if (state.lastSuit !== card.suit) return 0;
  return state.resonance >= 2 ? 6 : 3;
}

export function canPlay(state, card) {
  return state.phase === "play" && card.cost <= state.player.energy;
}

export function playCard(state, uid) {
  const p = state.player;
  const index = p.hand.findIndex((c) => c.uid === uid);
  if (index < 0) return false;
  const card = p.hand[index];
  if (!canPlay(state, card)) return false;
  p.hand.splice(index, 1);
  p.energy -= card.cost;
  p.discard.push(card);
  state.stats.played++;

  const bonus = resonanceBonus(state, card);
  if (bonus > 0) {
    state.resonance++;
    state.stats.resonances++;
    if (state.resonance >= 2) drawCards(state, 1);
  } else {
    state.resonance = 0;
  }
  state.lastSuit = card.suit;
  if (!state.playedSuits.includes(card.suit)) state.playedSuits.push(card.suit);
  if (state.playedSuits.length >= 3 && !state.prismDone) {
    state.prismDone = true;
    p.energy += 2;
    state.log = "PRISM! Three suits in one turn: +2 energy.";
  }

  const power = card.power + (["strike", "pierce", "shield", "drain"].includes(card.kind) ? bonus : 0);
  if (card.kind === "strike") { const dealt = hurt(state, "warden", power); state.stats.bestHit = Math.max(state.stats.bestHit, dealt); state.log = `${card.name} strikes for ${power}${bonus ? ` (resonance +${bonus})` : ""}.`; }
  else if (card.kind === "pierce") { const dealt = hurt(state, "warden", power, true); state.stats.bestHit = Math.max(state.stats.bestHit, dealt); state.log = `${card.name} pierces for ${power}, shield ignored.`; }
  else if (card.kind === "shield") { p.shield += power; state.log = `${card.name}: shield ${p.shield}.`; }
  else if (card.kind === "mend") { p.life = Math.min(MAX_LIFE, p.life + card.power); state.log = `${card.name} mends ${card.power} life.`; }
  else if (card.kind === "drain") { hurt(state, "warden", power); p.life = Math.min(MAX_LIFE, p.life + Math.ceil(power / 2)); state.log = `${card.name} drains ${power}.`; }
  else if (card.kind === "draw") { drawCards(state, card.power); state.log = `${card.name}: drew ${card.power}.`; }
  else if (card.kind === "surge") { p.energy += 1; state.log = `${card.name}: +1 energy.`; }
  else if (card.kind === "weaken") {
    if (state.warden.intent) state.warden.intent.power = Math.max(0, state.warden.intent.power - card.power);
    state.log = `${card.name} weakens the Warden's intent by ${card.power}.`;
  }
  if (state.warden.life <= 0) state.phase = "win";
  return true;
}

export function endTurn(state) {
  if (state.phase !== "play") return;
  const intent = state.warden.intent;
  if (intent && intent.power > 0) {
    if (intent.kind === "strike") { hurt(state, "player", intent.power); state.log = `The Warden strikes for ${intent.power}.`; }
    else if (intent.kind === "shield") { state.warden.shield += intent.power; state.log = `The Warden shields ${intent.power}.`; }
    else if (intent.kind === "drain") { hurt(state, "player", intent.power); state.warden.life = Math.min(WARDEN_LIFE, state.warden.life + intent.power); state.log = `The Warden drains ${intent.power}.`; }
    else if (intent.kind === "curse" && state.player.hand.length > 0) {
      const lost = state.player.hand.splice(Math.floor(state.rng() * state.player.hand.length), 1)[0];
      state.player.discard.push(lost);
      state.log = `Cursed: ${lost.name} slips into the river.`;
    }
  } else {
    state.log = "The Warden hesitates, weakened.";
  }
  if (state.player.life <= 0) { state.phase = "loss"; return; }
  state.turn++;
  state.player.energy = 3;
  state.player.shield = Math.floor(state.player.shield / 2);
  state.playedSuits = []; state.lastSuit = null; state.resonance = 0; state.prismDone = false;
  drawCards(state, 2);
  rollIntent(state);
}

// Greedy ferryman used for balance simulations: counter the telegraphed intent first.
export function heuristicMove(state) {
  const intent = state.warden.intent;
  const playable = state.player.hand.filter((c) => canPlay(state, c));
  if (playable.length === 0) return null;
  const score = (c) => {
    let s = c.power - c.cost * 1.5;
    if (c.suit === state.lastSuit) s += 3;
    if (intent?.kind === "strike" && c.kind === "shield") s += intent.power * 0.8;
    if (intent?.kind === "strike" && c.kind === "weaken") s += 4;
    if (state.warden.shield > 4 && c.kind === "pierce") s += 5;
    if (intent?.kind === "shield" && c.kind === "strike") s -= 3;
    if (state.player.life < 12 && (c.kind === "mend" || c.kind === "drain")) s += 5;
    if (c.kind === "draw" || c.kind === "surge") s += 2;
    return s;
  };
  return playable.sort((a, b) => score(b) - score(a))[0];
}

export function simulateGame(seed) {
  const state = newGame(seed);
  state.phase = "play";
  let guard = 0;
  while (state.phase === "play" && guard++ < 200) {
    let move = heuristicMove(state);
    while (move && state.phase === "play") {
      playCard(state, move.uid);
      move = heuristicMove(state);
    }
    if (state.phase === "play") endTurn(state);
  }
  return { phase: state.phase, turns: state.turn, life: state.player.life };
}
