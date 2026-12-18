// The Last Ferry — entry point: wires engine, rendering, input and sound.
// ?shot=table|title|win|loss renders a deterministic staged state for screenshots.

import { newGame, playCard, endTurn } from "./engine.js";
import { render } from "./render.js";
import { bindInput } from "./input.js";
import { unlockAudio, playSound } from "./audio.js";
import { stagedState } from "./shots.js";

const root = document.getElementById("stage");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

if (shot) document.body.classList.add("shot");
let state = shot ? stagedState(shot, Number(params.get("seed") || 11)) : newGame(Date.now() % 100000);

function paint() {
  render(state, root);
  if (state.floaters.length) {
    const shown = state.floaters.splice(0);
    setTimeout(() => { if (state.floaters.length === 0) render(state, root); }, 950);
    void shown;
  }
}

function afterAction(sound) {
  if (state.phase === "win") playSound("win");
  else if (state.phase === "loss") playSound("loss");
  else if (sound) playSound(sound);
  paint();
}

function tryPlay(uid) {
  unlockAudio();
  const card = state.player.hand.find((c) => c.uid === uid);
  if (!card || state.phase !== "play") return;
  const wardenLife = state.warden.life;
  if (playCard(state, uid)) {
    afterAction(state.warden.life < wardenLife ? "hit" : card.kind === "shield" ? "shield" : "card");
  }
}

bindInput(root, {
  onCard: tryPlay,
  onCardIndex(index) {
    const card = state.player.hand[index];
    if (card) tryPlay(card.uid);
  },
  onEndTurn() {
    unlockAudio();
    if (state.phase !== "play") return;
    endTurn(state);
    afterAction("bell");
  },
  onStart() {
    unlockAudio();
    if (state.phase === "title") { state.phase = "play"; playSound("bell"); paint(); }
  },
  onRestart() {
    unlockAudio();
    state = newGame(Date.now() % 100000);
    state.phase = "play";
    playSound("bell");
    paint();
  },
  onStartOrRestart() {
    if (state.phase === "title") this.onStart();
    else if (state.phase === "win" || state.phase === "loss") this.onRestart();
  },
});

paint();
