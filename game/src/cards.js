// The Last Ferry — card catalogue: four river suits told apart by shape and colour,
// every card a toll, a tool, or a trick the ferryman can play against the Warden.

export const SUITS = {
  ember: { name: "Ember", glyph: "▲", colour: "#ff5a3c", soft: "#ffd9cf" },
  tide: { name: "Tide", glyph: "●", colour: "#2ea8ff", soft: "#d2ecff" },
  bloom: { name: "Bloom", glyph: "◆", colour: "#37d67a", soft: "#d3f6df" },
  spark: { name: "Spark", glyph: "★", colour: "#ffb400", soft: "#ffefc4" },
};

// kind: strike | pierce | shield | mend | drain | draw | surge | weaken
export const CARD_POOL = [
  { id: "oar-swing", name: "Oar Swing", suit: "ember", cost: 1, power: 5, kind: "strike", text: "Strike 5" },
  { id: "lantern-flare", name: "Lantern Flare", suit: "ember", cost: 2, power: 9, kind: "strike", text: "Strike 9" },
  { id: "coal-heart", name: "Coal Heart", suit: "ember", cost: 3, power: 14, kind: "strike", text: "Strike 14" },
  { id: "ember-ward", name: "Ember Ward", suit: "ember", cost: 1, power: 6, kind: "shield", text: "Shield 6" },
  { id: "undercurrent", name: "Undercurrent", suit: "tide", cost: 1, power: 4, kind: "drain", text: "Drain 4: hurt + heal" },
  { id: "deep-pull", name: "Deep Pull", suit: "tide", cost: 2, power: 7, kind: "drain", text: "Drain 7: hurt + heal" },
  { id: "mist-veil", name: "Mist Veil", suit: "tide", cost: 1, power: 4, kind: "weaken", text: "Weaken intent by 4" },
  { id: "still-water", name: "Still Water", suit: "tide", cost: 2, power: 10, kind: "shield", text: "Shield 10" },
  { id: "reed-spear", name: "Reed Spear", suit: "bloom", cost: 1, power: 5, kind: "pierce", text: "Pierce 5: ignores shield" },
  { id: "thorn-ram", name: "Thorn Ram", suit: "bloom", cost: 2, power: 8, kind: "pierce", text: "Pierce 8: ignores shield" },
  { id: "river-herb", name: "River Herb", suit: "bloom", cost: 1, power: 6, kind: "mend", text: "Mend 6 life" },
  { id: "second-wind", name: "Second Wind", suit: "bloom", cost: 0, power: 1, kind: "surge", text: "+1 energy this turn" },
  { id: "coin-toss", name: "Coin Toss", suit: "spark", cost: 0, power: 2, kind: "draw", text: "Draw 2 cards" },
  { id: "star-chart", name: "Star Chart", suit: "spark", cost: 1, power: 3, kind: "draw", text: "Draw 3 cards" },
  { id: "bell-toll", name: "Bell Toll", suit: "spark", cost: 2, power: 8, kind: "strike", text: "Strike 8" },
  { id: "golden-toll", name: "Golden Toll", suit: "spark", cost: 3, power: 12, kind: "pierce", text: "Pierce 12: ignores shield" },
];

export function buildDeck(rng) {
  const copies = [];
  for (const card of CARD_POOL) {
    copies.push(card, card);
    if (card.cost <= 1) copies.push(card);
  }
  for (let i = copies.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copies[i], copies[j]] = [copies[j], copies[i]];
  }
  return copies.map((card, index) => ({ ...card, uid: `${card.id}-${index}` }));
}
