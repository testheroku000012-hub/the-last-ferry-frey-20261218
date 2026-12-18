// The Last Ferry — rendering: night-river table, big readable cards, telegraphed
// intent banner, ferry crossing track, and title / win / loss screens.

import { SUITS } from "./cards.js";
import { MAX_LIFE, WARDEN_LIFE, canPlay, resonanceBonus } from "./engine.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function lifeBar(life, max, cls) {
  const pct = Math.max(0, Math.min(100, (life / max) * 100));
  return `<div class="lifebar ${cls}"><span style="width:${pct}%"></span></div>`;
}

function cardHtml(state, card, index) {
  const suit = SUITS[card.suit];
  const playable = canPlay(state, card);
  const bonus = resonanceBonus(state, card);
  return `<button class="card ${playable ? "playable" : "dim"}" data-uid="${card.uid}"
    style="--suit:${suit.colour};--soft:${suit.soft};animation-delay:${index * 70}ms"
    aria-label="${esc(card.name)}, cost ${card.cost}, ${esc(card.text)}">
    <span class="cost">${card.cost}</span>
    <span class="glyph">${suit.glyph}</span>
    <span class="power">${card.power}${bonus && ["strike", "pierce", "shield", "drain"].includes(card.kind) ? `<em>+${bonus}</em>` : ""}</span>
    <span class="cname">${esc(card.name)}</span>
    <span class="ctext">${esc(card.text)}</span>
    <span class="csuit">${suit.glyph} ${suit.name} · key ${index + 1}</span>
  </button>`;
}

function cardBack(index) {
  return `<div class="card back" style="animation-delay:${index * 70}ms"><span class="backmoon"></span><span class="backwave">≋ ≋ ≋</span></div>`;
}

function ferryTrack(state) {
  const progress = Math.max(0, Math.min(1, 1 - state.warden.life / WARDEN_LIFE));
  return `<div class="track" aria-label="Ferry crossing progress">
    <span class="shore left">NEAR SHORE</span>
    <div class="riverline"><span class="ferry" style="left:${4 + progress * 88}%">⛵</span></div>
    <span class="shore right">FAR SHORE</span>
  </div>`;
}

function intentHtml(state) {
  const intent = state.warden.intent;
  if (!intent) return "";
  const icon = { strike: "⚔", shield: "🛡", drain: "≋", curse: "☾" }[intent.kind] || "!";
  const counter = { strike: "Counter: Shield or Weaken", shield: "Counter: Pierce ignores it", drain: "Counter: burst him down", curse: "Counter: play your best card now" }[intent.kind];
  return `<div class="intent intent-${intent.kind}">
    <strong>${icon} WARDEN ${esc(intent.label).toUpperCase()} ${intent.power}</strong>
    <span>${counter}</span>
  </div>`;
}

function tableHtml(state) {
  const p = state.player, w = state.warden;
  const energy = "●".repeat(Math.min(6, p.energy)) + "○".repeat(Math.max(0, 3 - p.energy));
  const combo = state.resonance > 0
    ? `RESONANCE ×${state.resonance + 1} — same suit again for +${state.resonance >= 2 ? 6 : 3}`
    : state.playedSuits.length === 2 ? "One more suit = PRISM (+2 energy)" : "Chain one suit for Resonance · 3 suits = Prism";
  const slots = ["ember", "tide", "bloom", "spark"].map((suit) => {
    const lit = state.playedSuits.includes(suit);
    return `<span class="slot ${lit ? "lit" : ""}" style="--suit:${SUITS[suit].colour}">${SUITS[suit].glyph}</span>`;
  }).join("");
  return `
  <section class="table">
    <header class="duelist warden">
      <div class="portrait warden-face"><span class="hood"></span><span class="eyes"></span></div>
      <div class="who"><h2>THE RIVER WARDEN</h2>${lifeBar(w.life, WARDEN_LIFE, "foe")}
        <p class="nums">♥ ${w.life}/${WARDEN_LIFE} ${w.shield ? `· 🛡 ${w.shield}` : ""}</p></div>
      <div class="foehand">${[0, 1, 2, 3, 4].map(cardBack).join("")}</div>
      <div class="turnbadge">TURN ${state.turn}</div>
    </header>
    ${intentHtml(state)}
    ${ferryTrack(state)}
    <div class="logline">${esc(state.log)}</div>
    <div class="combo">${slots} ${combo}</div>
    <footer class="duelist you">
      <div class="who"><h2>YOU · THE FERRYMAN</h2>${lifeBar(p.life, MAX_LIFE, "hero")}
        <p class="nums">♥ ${p.life}/${MAX_LIFE} ${p.shield ? `· 🛡 ${p.shield}` : ""} · <span class="energy">${energy}</span> energy · deck ${p.deck.length}</p></div>
      <button id="endturn" class="endturn">END TURN ⏎</button>
    </footer>
    <section class="hand">${p.hand.map((c, i) => cardHtml(state, c, i)).join("")}</section>
    <p class="hint">Click a card or press 1–${p.hand.length} · E / Enter ends the turn · read the Warden's intent, then counter it</p>
    ${state.floaters.map((f) => `<span class="floater ${f.who}">${esc(f.text)}</span>`).join("")}
  </section>`;
}

function titleHtml(state) {
  const fan = state.player.hand.slice(0, 5);
  return `<section class="screen title-screen">
    <div class="moon"></div>
    <p class="kicker">A CARD DUEL ON THE NIGHT RIVER</p>
    <h1>THE LAST<br>FERRY</h1>
    <p class="tagline">The River Warden bars the far shore. He shows his next move before every turn — read it, counter it, and chain your suits to cross.</p>
    <div class="fan">${fan.map((c, i) => cardHtml({ ...state, phase: "play", player: { ...state.player, energy: 9 }, lastSuit: null, resonance: 0 }, c, i)).join("")}</div>
    <ul class="rules">
      <li><strong>▲ ● ◆ ★</strong> Chain one suit: <b>Resonance +3/+6</b>. Three suits: <b>Prism +2 energy</b>.</li>
      <li><strong>⚔ intent</strong> The Warden telegraphs strike / shield / drain / curse — shield, pierce, weaken, or burst.</li>
      <li><strong>♥ ${MAX_LIFE} vs ${WARDEN_LIFE}</strong> Every point of damage rows the ferry toward the far shore.</li>
    </ul>
    <button id="start" class="bigbtn">▶ &nbsp;RING THE BELL — START</button>
    <p class="hint">Mouse or keys 1–5 to play · E to end turn · works fully offline</p>
  </section>`;
}

function endHtml(state) {
  const win = state.phase === "win";
  const sparks = Array.from({ length: 28 }, (_, i) => `<span class="spark" style="left:${(i * 37) % 100}%;animation-delay:${(i % 9) * 160}ms;background:${["#ffb400", "#2ea8ff", "#37d67a", "#ff5a3c"][i % 4]}"></span>`).join("");
  return `<section class="screen end-screen ${win ? "win" : "loss"}">
    ${win ? sparks : ""}
    <div class="moon ${win ? "gold" : "dim"}"></div>
    <p class="kicker">${win ? "THE CROSSING IS YOURS" : "THE RIVER KEEPS ITS TOLL"}</p>
    <h1>${win ? "THE FAR SHORE" : "THE RIVER<br>KEEPS YOU"}</h1>
    <p class="tagline">${win
      ? `The Warden bows and steps aside. You crossed in ${state.turn} turns with ♥ ${state.player.life} to spare.`
      : `The ferry drifts back to the near shore on turn ${state.turn}. The Warden still stands at ♥ ${state.warden.life}.`}</p>
    <div class="stats">
      <div><strong>${state.turn}</strong><span>turns</span></div>
      <div><strong>${state.stats.played}</strong><span>cards played</span></div>
      <div><strong>${state.stats.bestHit}</strong><span>best hit</span></div>
      <div><strong>${state.stats.resonances}</strong><span>resonances</span></div>
    </div>
    ${ferryTrack(state)}
    ${!win && state.warden.intent ? `<p class="hint">His last telegraphed move: ${esc(state.warden.intent.label)} ${state.warden.intent.power} — counter it next crossing.</p>` : ""}
    <button id="again" class="bigbtn">${win ? "▶ &nbsp;CROSS AGAIN" : "▶ &nbsp;TRY THE CROSSING AGAIN"}</button>
  </section>`;
}

export function render(state, root) {
  root.innerHTML = state.phase === "title" ? titleHtml(state)
    : state.phase === "play" ? tableHtml(state)
    : endHtml(state);
}
