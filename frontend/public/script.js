import { label, read } from "./read.js";
import { isLetter, isNumber, sort } from "./sort.js";

const API = "https://bajajfinservprojectt.onrender.com/bfhl", WAIT = 2500;
const $ = (id) => document.getElementById(id), still = matchMedia("(prefers-reduced-motion: reduce)");
const kind = (x) => (isNumber(x) ? "numbers" : isLetter(x) ? "alphabets" : "pile");
let tiles = [], sorted = false;

const turn = (i, n) => (((i * 7919 + 13) % 100) / 50 - 1) * n;
function tile(x, i) {
  const el = document.createElement("li");
  el.className = `tile paper ${isNumber(x) ? "num p-pink" : isLetter(x) ? "p-beige" : "p-grey"}`; if (kind(x) === "pile") el.style.color = "#f7f2ec";
  el.textContent = label(x); el.style.setProperty("--r", `${turn(i, 11).toFixed(1)}deg`); el.style.setProperty("--tx", `${turn(i + 3, 5).toFixed(0)}px`); el.style.setProperty("--ty", `${turn(i + 7, 9).toFixed(0)}px`);
  return { x, el };
}
function pour() {
  const r = read($("in").value); sorted = false;
  tiles = (r.list ?? []).map(tile);
  $("pile").replaceChildren(...tiles.map((t) => t.el)); for (const id of ["numbers", "alphabets", "highest"]) $(id).replaceChildren();
  $("said").textContent = ""; $("raw").hidden = true; return r;
}
const none = (t) => Object.assign(document.createElement("li"), { className: "none", textContent: t });

/** Moves every tile to its tray, sliding from where it was (first, last, invert, play). */
function move(answer) {
  const from = tiles.map((t) => t.el.getBoundingClientRect());
  tiles.forEach((t) => { const k = kind(t.x); if (k !== "pile") $(k).append(t.el); });
  if (!answer.numbers.length) $("numbers").append(none("No numbers in this one.")); if (!answer.alphabets.length) $("alphabets").append(none("No letters in this one."));
  const top = answer.highest_alphabet[0]; $("highest").replaceChildren(top === undefined ? none("None") : tile(top, 2).el);
  if (still.matches) return;
  tiles.forEach((t, i) => { const b = t.el.getBoundingClientRect(), a = from[i]; if (!b.width) return; t.el.style.zIndex = 2; t.el.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) rotate(${turn(i, 60)}deg)` }, { transform: `translate(${(a.left - b.left) * 0.45}px,${(a.top - b.top) * 0.6 - 50}px) scale(1.18)`, offset: 0.55 }, { transform: "none" }], { duration: 620, delay: Math.min(i * 55, 900), easing: "cubic-bezier(.4,0,.2,1)", fill: "backwards" }); });
  $("highest").firstChild.animate([{ transform: "translateY(-6rem) rotate(20deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, delay: Math.min(tiles.length * 55, 900) + 450, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "backwards" });
}
async function ask(data) {
  const t = performance.now();
  try {
    const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data }), signal: AbortSignal.timeout(WAIT) });
    const a = await r.json(); if (!r.ok || !a.is_success) throw 0;
    return { answer: a, said: `The server sorted these in ${Math.round(performance.now() - t)} ms.` };
  } catch { return { answer: { is_success: true, ...sort(data) }, said: "The server is asleep, so your browser sorted these with the same rules." }; }
}
$("form").onsubmit = async (e) => {
  e.preventDefault(); const { list, error } = sorted || !tiles.length ? pour() : read($("in").value);
  $("error").textContent = error ?? ""; if (error) return $("in").focus();
  const b = e.submitter ?? $("form").querySelector(".btn"); b.disabled = true; $("said").textContent = "Sorting…";
  const { answer, said } = await ask(list); b.disabled = false; sorted = true;
  const rest = list.filter((x) => kind(x) === "pile");
  move({ ...answer, ...sort(list) }); $("said").textContent = `${said}${rest.length ? (rest.length === 1 ? ` “${label(rest[0])}” is neither, so it stays on the bench.` : ` ${rest.length} things are neither, so they stay on the bench.`) : ""}`;
  $("json").textContent = JSON.stringify(answer, null, 2).replace(/\[\s+([^[\]]*?)\s+\]/g, (_, m) => `[${m.replace(/\s*\n\s*/g, " ")}]`); $("raw").hidden = false;
  if (innerWidth < 900) $("pile").scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" });
};
$("in").oninput = () => { $("error").textContent = ""; pour(); };
$("mix").onclick = () => { const A = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz", l = Array.from({ length: 12 }, (_, i) => (i % 5 === 4 ? ["$", "ok", "?", "#", "hi"][Math.floor(Math.random() * 5)] : Math.random() < 0.5 ? A[Math.floor(Math.random() * A.length)] : String(Math.floor(Math.random() * 400)))); $("in").value = `{ "data": ${JSON.stringify(l).replaceAll(",", ", ")} }`; $("error").textContent = ""; pour(); };
document.querySelector(".show").onclick = (e) => { const b = e.target.closest("[data-show]"); if (!b) return; const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); document.querySelector(`[data-tray="${b.dataset.show}"]`).hidden = !on; };
pour();
