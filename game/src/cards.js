// cards.js — the deck, the four suits, the five Keepers, and the one
// deep mechanic: the Resonance Chain. A card resonates with the Altar
// when it shares the Altar's suit or sits one value away; resonant
// damage is value + Chain and the Chain grows, dissonant damage is
// halved, breaks the Chain, and backlashes the player for 1.

export const SUITS = [
  { id: "api", icon: "🔥", name: "Api · Fire", color: "#c0392b",
    names: ["Bara Kecil", "Percik Dapur", "Lidah Tungku", "Obor Pasar",
            "Bara Kawah", "Lahar Muda", "Matahari Terik", "Api Abadi"] },
  { id: "air", icon: "💧", name: "Air · Water", color: "#2471a3",
    names: ["Tetes Embun", "Riak Kali", "Arus Sawah", "Ombak Kecil",
            "Sungai Bengawan", "Air Terjun", "Laut Selatan", "Samudra Dalam"] },
  { id: "angin", icon: "🍃", name: "Angin · Wind", color: "#1e8449",
    names: ["Hembus Pagi", "Daun Berbisik", "Angin Sawah", "Layangan Naik",
            "Badai Kecil", "Angin Muson", "Topan Ladang", "Langit Terbuka"] },
  { id: "tanah", icon: "⛰️", name: "Tanah · Earth", color: "#7d6608",
    names: ["Butir Pasir", "Tanah Liat", "Batu Kali", "Bukit Kapur",
            "Gunung Kecil", "Tebing Curam", "Puncak Awan", "Bumi Pertiwi"] },
];

// Five Keepers, five degrees of listening: life rises, and the AI plays
// its best-scoring card more often (skill 55% to 100%).
export const KEEPERS = [
  { name: "Sari, Keeper of the First Note", hp: 32, skill: 0.55,
    line: "“Listen first. Strike second.”" },
  { name: "Bimo, the River Drummer", hp: 36, skill: 0.7,
    line: "“My river never plays the same note twice.”" },
  { name: "Ratna, Weaver of Wind", hp: 40, skill: 0.82,
    line: "“A loose thread breaks the whole cloth.”" },
  { name: "Agung, Mountain Listener", hp: 45, skill: 0.92,
    line: "“The mountain answers only the patient.”" },
  { name: "Dewi Laras, the Final Tuning", hp: 52, skill: 1,
    line: "“Show me a harmony I have not heard.”" },
];

export const costOf = (value) => Math.ceil(value / 3);
export const isResonant = (card, altar) =>
  card.suit === altar.suit || Math.abs(card.value - altar.value) === 1;
export const damageOf = (card, altar, chain) =>
  isResonant(card, altar) ? card.value + chain : Math.floor(card.value / 2);

export function makeCard(suit, value) {
  return { suit, value, name: SUITS[suit].names[value - 1], cost: costOf(value) };
}

// One full deck: 4 suits x values 1-8 = 32 named cards, shuffled.
export function makeDeck(rng = Math.random) {
  const deck = [];
  for (let s = 0; s < 4; s++)
    for (let v = 1; v <= 8; v++) deck.push(makeCard(s, v));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
