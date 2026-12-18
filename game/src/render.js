// render.js — draws the whole table from state: both hands with
// readable values, suits and costs, resonant cards ringed in green
// with their exact damage, the Altar and Chain in the centre, life
// bars, energy pips, and the five-Keeper ladder. Plus the juice:
// floating damage, twelve particles a hit, and a shake on big chains.

import { SUITS, KEEPERS, isResonant, damageOf } from "./cards.js";

const el = (id) => document.getElementById(id);

export function logLine(html) {
  const box = el("log");
  box.innerHTML = html + "<br>" + box.innerHTML;
}

export function clearLog() { el("log").innerHTML = ""; }

function cardHTML(state, card, index, small, selected) {
  const res = isResonant(card, state.altar);
  const dmg = damageOf(card, state.altar, small ? state.oppChain : state.chain);
  const suit = SUITS[card.suit];
  return `<div class="card ${small ? "small" : ""} ${res ? "resonant" : ""} ${
      !small && index === selected ? "sel" : ""}"
    ${small ? "" : `data-pick="${index}"`} style="border-color:${suit.color}">
    <div class="cost">${card.cost}</div>
    <div class="v">${card.value}</div>
    <div class="suit">${suit.icon}</div>
    <div class="name">${card.name}</div>
    <small>${suit.name}</small><br>
    <span class="tag ${res ? "res" : ""}">${
      res ? "♪ RESONANT " + dmg + " dmg" : "dissonant " + dmg + " dmg"}</span>
  </div>`;
}

export function render(state, selected) {
  if (!state) return;
  const keeper = KEEPERS[state.stage];
  el("stageBox").innerHTML =
    `<b>Stage ${state.stage + 1}/5</b> · Turn ${state.turn}<br>` +
    `<small>32 named cards · 4 suits · 5 Keepers</small>`;
  el("ladder").innerHTML = KEEPERS.map((k, i) =>
    `<span class="rung ${i < state.stage ? "done" : i === state.stage ? "now" : ""}">` +
    `${i + 1}. ${k.name.split(",")[0]}</span>`).join("");
  el("oppName").textContent = keeper.name;
  el("oppHpTxt").textContent =
    `❤ ${Math.max(0, state.oppHp)}/${state.oppMax} · Chain ×${state.oppChain}`;
  el("oppHp").style.width = Math.max(0, state.oppHp / state.oppMax * 100) + "%";
  el("myHpTxt").textContent = `❤ ${Math.max(0, state.myHp)}/${state.myMax}`;
  el("myHp").style.width = Math.max(0, state.myHp / state.myMax * 100) + "%";
  el("pips").innerHTML = [0, 1, 2, 3].map((i) =>
    `<span class="pip ${i < state.energy ? "on" : ""}"></span>`).join("");
  el("oppHand").innerHTML =
    state.oppHand.map((c, i) => cardHTML(state, c, i, true, selected)).join("");
  el("myHand").innerHTML =
    state.hand.map((c, i) => cardHTML(state, c, i, false, selected)).join("") ||
    "<p>No cards — end turn to draw.</p>";
  const a = state.altar;
  el("altar").innerHTML =
    `<small>THE ALTAR OF RESONANCE</small>
     <div class="big">${SUITS[a.suit].icon} ${a.value}</div>
     <b>${SUITS[a.suit].name}</b> · value ${a.value}<br>
     <span id="chain">♪ Chain ×${state.chain}${state.chain ? " (+" + state.chain + " dmg)" : ""}</span><br>
     <small>Resonate: same suit, or value ${a.value - 1 < 1 ? "—" : a.value - 1} / ${a.value + 1 > 8 ? "—" : a.value + 1}</small>`;
  el("endBtn").disabled = state.over || state.busy;
}

export function juice(handId, text, color) {
  const rect = el(handId).getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + 40;
  const float = document.createElement("div");
  float.className = "float";
  float.textContent = text;
  float.style.left = x + "px";
  float.style.top = y + "px";
  if (color) float.style.color = color;
  document.body.appendChild(float);
  setTimeout(() => float.remove(), 1000);
  for (let i = 0; i < 12; i++) {
    const p = document.createElement("div");
    p.className = "part";
    p.style.background = color || "#ffd977";
    p.style.left = x + "px";
    p.style.top = y + "px";
    document.body.appendChild(p);
    const angle = Math.random() * 6.28;
    const dist = 40 + Math.random() * 90;
    p.animate(
      [{ transform: "translate(0,0)", opacity: 1 },
       { transform: `translate(${Math.cos(angle) * dist}px,${Math.sin(angle) * dist - 30}px)`, opacity: 0 }],
      { duration: 650, easing: "ease-out" });
    setTimeout(() => p.remove(), 660);
  }
}

export function shakeTable() {
  el("app").classList.add("shake");
  setTimeout(() => el("app").classList.remove("shake"), 260);
}
