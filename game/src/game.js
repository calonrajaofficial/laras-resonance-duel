// game.js — campaign state and turn flow. Attack and defence are the
// same decision: every card you play becomes the new Altar, so you
// choose what the Keeper can resonate with next. Once a turn you may
// discard to retune the Altar's suit — patience as a move.

import { SUITS, KEEPERS, makeCard, makeDeck, isResonant, damageOf } from "./cards.js";
import { cardTone, selectTone, retuneTone, refuseTone, endTone } from "./audio.js";
import { render, logLine, clearLog, juice, shakeTable } from "./render.js";

let S = null;
let selected = -1;
const draw = () => render(S, selected);

function newStage(stage, myHp) {
  const deck = makeDeck();
  const oppDeck = makeDeck();
  S = {
    stage, myHp: myHp ?? 40, myMax: 40,
    oppHp: KEEPERS[stage].hp, oppMax: KEEPERS[stage].hp,
    hand: deck.splice(0, 5), oppHand: oppDeck.splice(0, 5),
    deck, oppDeck, energy: 3, oppEnergy: 3,
    chain: 0, oppChain: 0,
    altar: { suit: Math.floor(Math.random() * 4),
             value: 1 + Math.floor(Math.random() * 8) },
    turn: 1, over: false, busy: false, discarded: false,
  };
  selected = -1;
  logLine(`<b>Stage ${stage + 1}: ${KEEPERS[stage].name}</b> — ${KEEPERS[stage].line}`);
  draw();
}

// Play one card for "me" or "opp": damage lands, the card becomes the
// new Altar, resonance grows that side's Chain, dissonance breaks it
// and backlashes the player who played deaf.
function applyPlay(who, index) {
  const hand = who === "me" ? S.hand : S.oppHand;
  const card = hand[index];
  if (!card) return;
  const chain = who === "me" ? S.chain : S.oppChain;
  const res = isResonant(card, S.altar);
  const dmg = damageOf(card, S.altar, chain);
  hand.splice(index, 1);
  S.altar = { suit: card.suit, value: card.value };
  if (who === "me") {
    S.energy -= card.cost;
    S.oppHp -= dmg;
    S.chain = res ? S.chain + 1 : 0;
    if (!res) S.myHp -= 1;
  } else {
    S.oppEnergy -= card.cost;
    S.myHp -= dmg;
    S.oppChain = res ? S.oppChain + 1 : 0;
    if (!res) S.oppHp -= 1;
  }
  cardTone(card.value, res);
  logLine(`${who === "me" ? "You play" : "Keeper plays"} <b>${card.name}</b> ` +
    `(${SUITS[card.suit].icon}${card.value}) — ${res ? "♪ RESONANT" : "dissonant"}, ` +
    `<b>${dmg} damage</b>${res ? "" : ", 1 backlash"}.`);
  juice(who === "me" ? "oppHand" : "myHand",
        (res ? "♪ " : "") + "-" + dmg, res ? "#7ee2a8" : "#ff9c7a");
  if (res && chain >= 2) shakeTable();
}

function checkEnd() {
  if (S.oppHp <= 0) {
    S.over = true;
    overlay(S.stage >= 4 ? "win" : "stage");
    return true;
  }
  if (S.myHp <= 0) {
    S.over = true;
    overlay("loss");
    return true;
  }
  return false;
}

function pick(index) {
  if (!S || S.over || S.busy) return;
  if (selected === index) play(index);
  else { selected = index; selectTone(); draw(); }
}

function play(index) {
  const card = S.hand[index];
  if (!card || S.over || S.busy) return;
  if (card.cost > S.energy) {
    logLine("Not enough energy for " + card.name + " (cost " + card.cost +
            "). End turn or discard to retune.");
    refuseTone();
    return;
  }
  selected = -1;
  applyPlay("me", index);
  draw();
  checkEnd();
}

function discard() {
  if (S.discarded) {
    logLine("Only one retune per turn — harmony needs patience.");
    return;
  }
  if (selected < 0 || S.over || S.busy) {
    logLine("Select a card first, then discard it to retune the Altar to its suit.");
    return;
  }
  const card = S.hand.splice(selected, 1)[0];
  S.altar.suit = card.suit;
  S.discarded = true;
  selected = -1;
  retuneTone();
  logLine(`You discard <b>${card.name}</b> — the Altar retunes to ` +
          `${SUITS[card.suit].name}. Chain kept ×${S.chain}.`);
  draw();
}

function drawUp(who) {
  const hand = who === "me" ? S.hand : S.oppHand;
  const deck = who === "me" ? S.deck : S.oppDeck;
  while (hand.length < 5 && deck.length) hand.push(deck.pop());
  if (!deck.length) deck.push(...makeDeck());
}

// The Keeper reads the Altar too: it scores every affordable card by
// damage plus a resonance bonus minus cost, and plays its best with
// probability = its skill, otherwise a random affordable card. Its
// choices are face-up, so you can read and counter them.
function keeperTurn() {
  S.oppEnergy = 3;
  let guard = 0;
  while (guard++ < 6) {
    const options = S.oppHand
      .map((c, i) => ({ c, i, score: damageOf(c, S.altar, S.oppChain) +
                       (isResonant(c, S.altar) ? 3 : 0) - c.cost }))
      .filter((o) => o.c.cost <= S.oppEnergy)
      .sort((a, b) => b.score - a.score);
    if (!options.length) break;
    const chosen = (Math.random() < KEEPERS[S.stage].skill || options.length === 1)
      ? options[0].i
      : options[Math.floor(Math.random() * options.length)].i;
    applyPlay("opp", chosen);
    draw();
    if (checkEnd()) return false;
  }
  return true;
}

function endTurn() {
  if (!S || S.over || S.busy) return;
  S.busy = true;
  selected = -1;
  draw();
  setTimeout(() => {
    if (!keeperTurn()) { S.busy = false; return; }
    drawUp("opp");
    S.turn++;
    S.energy = 3;
    S.discarded = false;
    drawUp("me");
    S.busy = false;
    logLine(`— Turn ${S.turn}: your energy refills. Chain ×${S.chain} still singing. —`);
    draw();
  }, 650);
}

function overlay(kind) {
  let html = "";
  if (kind === "title") {
    html = `<h2>♪ LARAS ♪</h2><p><b>The Resonance Duel</b></p>
      <p><i>Laras</i> is the tuning of a gamelan: no single bronze key is the music —<br>
      the music is the relation between keys.</p>
      <p>Play cards that <b>resonate</b> with the Altar (same suit, or value ±1) to build a Chain:<br>
      each link adds +1 damage. Play deaf, and the chain breaks in your hands.</p>
      <p>32 named cards · 4 suits · 5 Keepers · 1 altar · keyboard 1–5 + Space</p>
      <button data-act="start">▶ Begin the Song</button>
      <p><small>Original game by Genta Super B · AI-assisted (disclosed) · offline, synthesized sound</small></p>`;
  } else if (kind === "stage") {
    html = `<h2>♪ STAGE CLEAR ♪</h2>
      <p>${KEEPERS[S.stage].name} bows. The tuning deepens…</p>
      <p>Your life: ${Math.max(0, S.myHp)}/${S.myMax} — fully restored for the next Keeper</p>
      <button data-act="next">Next Keeper ▶</button>`;
  } else if (kind === "win") {
    html = `<h2>🏆 PERFECT LARAS 🏆</h2>
      <p>You tuned all five Keepers. Dewi Laras smiles:</p>
      <p><i>“The strongest note is the one that listens.”</i></p>
      <p>Final life ${Math.max(0, S.myHp)}/${S.myMax} · Turns ${S.turn}</p>
      <button data-act="start">Play Again</button>`;
  } else {
    html = `<h2>🔇 THE SONG ENDS</h2>
      <p>${KEEPERS[S.stage].name} keeps the tuning — this time.</p>
      <p><i>Defeat is also a note. Hear what it teaches, then play again.</i></p>
      <button data-act="retry">Retry This Keeper</button>
      <button data-act="start">New Campaign</button>`;
  }
  document.getElementById("ov").innerHTML =
    `<div class="overlay"><div class="sheet">${html}</div></div>`;
  endTone(kind !== "loss");
}

function start() {
  document.getElementById("ov").innerHTML = "";
  clearLog();
  newStage(0, 40);
}

// Input: click a card twice (select, then play), keys 1-5, Space, D.
document.getElementById("myHand").addEventListener("click", (e) => {
  const card = e.target.closest("[data-pick]");
  if (card) pick(+card.dataset.pick);
});
document.getElementById("ov").addEventListener("click", (e) => {
  const act = e.target.dataset && e.target.dataset.act;
  if (act === "start") start();
  else if (act === "retry") { document.getElementById("ov").innerHTML = ""; newStage(S.stage, 40); }
  else if (act === "next") { document.getElementById("ov").innerHTML = ""; newStage(S.stage + 1, 40); }
});
document.getElementById("endBtn").onclick = endTurn;
document.getElementById("discBtn").onclick = discard;
document.getElementById("newBtn").onclick = () => overlay("title");
document.addEventListener("keydown", (e) => {
  if (e.key >= "1" && e.key <= "5") pick(+e.key - 1);
  else if (e.key === " ") { e.preventDefault(); endTurn(); }
  else if (e.key.toLowerCase() === "d") discard();
});

// Screenshot states: real renders of this code — #table (the cover:
// a dense mid-duel table), #title, #win, #loss.
newStage(0, 40);
const shot = location.hash.replace("#", "");
if (shot === "table") {
  S.stage = 2; S.chain = 3; S.oppChain = 1;
  S.oppHp = 24; S.oppMax = KEEPERS[2].hp;
  S.myHp = 31; S.turn = 6; S.energy = 2;
  S.altar = { suit: 1, value: 5 };
  S.hand = [makeCard(1, 6), makeCard(1, 8), makeCard(0, 4),
            makeCard(2, 5), makeCard(3, 2)];
  S.oppHand = [makeCard(2, 7), makeCard(0, 3), makeCard(3, 6),
               makeCard(1, 2), makeCard(0, 8)];
  clearLog();
  logLine("<b>Stage 3: Ratna, Weaver of Wind</b> — “A loose thread breaks the whole cloth.”");
  logLine("You play <b>Sungai Bengawan</b> (💧5) — ♪ RESONANT, <b>8 damage</b>. Chain ×3 still singing.");
  draw();
} else if (shot === "win") {
  S.stage = 4; S.oppHp = 0; S.oppMax = KEEPERS[4].hp; S.myHp = 23; S.turn = 31;
  draw(); overlay("win");
} else if (shot === "loss") {
  S.stage = 2; S.myHp = 0; S.oppMax = KEEPERS[2].hp; S.oppHp = 18;
  draw(); overlay("loss");
} else {
  overlay("title");
}
