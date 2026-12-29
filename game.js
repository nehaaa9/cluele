// Cluele: a daily deduction game. Cases are generated from a seed, so every player gets the same one each day.
const $ = (s) => document.querySelector(s);
const MAX = 4, START_CLUES = 3;

const SCENES = [
  { t: "The Pembroke Foundation Gala", loot: "the Maharani sapphire", n: "At 11:42 pm the chandeliers flickered. When the lights returned, the display case stood open and empty.", c: ["#2a1840", "#a03a6a"] },
  { t: "Aboard the Aurelia, Monaco Harbour", loot: "the jeweled imperial egg", n: "The yacht's safe was found unlocked at midnight, the egg gone and the champagne still cold.", c: ["#0f3a5a", "#2ba0b8"] },
  { t: "Rooftop Soirée at The Meridian", loot: "the Cartier-cut diamond necklace", n: "A power cut lasted ninety seconds. It was long enough for someone to empty the penthouse vault.", c: ["#40202a", "#d9784a"] },
  { t: "The Ashworth Polo Charity Auction", loot: "the platinum Founders' Cup", n: "The trophy vanished from its plinth between the final lot and the closing toast.", c: ["#1f3f30", "#8bbf5a"] },
  { t: "Opening Night at the Fontaine Atelier", loot: "the gold-leaf cacao scepter", n: "The ribbon was cut at nine. By ten, the guest of honor's scepter had disappeared from the tasting room.", c: ["#33200f", "#c98a4a"] },
  { t: "Private Terminal, Farnborough", loot: "the Lacroix crystal decanter", n: "The charter's maiden flight was delayed when the cabin's centerpiece was found missing.", c: ["#1c2a5a", "#7a8fe0"] },
];
// [name, bio, skin, hair, hair style]
const PEOPLE = [
  ["Lord Alistair Pembroke", "Shipping heir", "#f1c9a5", "#b8b8c0", 0], ["Duchess Isolde Marchetti", "Perfume house founder", "#e8b48c", "#3a2418", 1],
  ["Baron Viktor von Adler", "Private equity", "#8d5a3b", "#111", 2], ["Countess Seraphine Duval", "Gallery owner", "#f6d5b8", "#c0562a", 3],
  ["Sir Rupert Ashworth", "Retired banker", "#d9a47a", "#e5e5e5", 2], ["Lady Odette Lacroix", "Art collector", "#c58a5f", "#1a1a1a", 1],
  ["Tabitha Voss", "Tech founder", "#6e4328", "#2a1a10", 3], ["Prince Leopold", "Minor royalty", "#f1c9a5", "#d9b45a", 0],
  ["Madame Celeste Fontaine", "Vineyard owner", "#e8b48c", "#7a2a2a", 1], ["Auguste Beaumont", "Michelin-starred chef", "#a8714a", "#222", 0],
  ["Honora Whitlock", "Hotel heiress", "#f6d5b8", "#e8c878", 1], ["Admiral Cornelius Hale", "Yacht club commodore", "#d9a47a", "#9a9aa5", 2],
];
const VALS = { color: ["red", "blue", "green", "purple", "gold"], item: ["monocle", "pearls", "cane", "sunglasses", "fan"], room: ["pool", "library", "ballroom", "garden", "kitchen"], time: ["7pm", "8pm", "9pm", "10pm"] };
const ITEM_X = { monocle: "a monocle", pearls: "a pearl necklace", cane: "a gold-handled cane", sunglasses: "sunglasses", fan: "a feather fan" };
const POS = { color: (v) => `was wearing ${v}`, item: (v) => `had ${ITEM_X[v]}`, room: (v) => `was in the ${v}`, time: (v) => `arrived at ${v}` };
const NEG = { color: (v) => `was not wearing ${v}`, item: (v) => `did not have ${ITEM_X[v]}`, room: (v) => `was not in the ${v}`, time: (v) => `did not arrive at ${v}` };
const HEX = { red: "#b3283a", blue: "#2a56a8", green: "#1f7a57", purple: "#6b3fa0", gold: "#c9a227" };

function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- case generator ----
// Six witness statements; exactly one is a lie. The culprit is the only suspect who contradicts exactly one statement.
const WITNESSES = ["The butler", "A waiter", "The sommelier", "The valet", "The pianist", "A security guard", "The florist", "The coat-check attendant"];
const VERBS = ["swears that", "insists that", "recalls that", "is certain that", "told the inspector that", "states that"];

function makeCase(seed) {
  for (let a = 0; ; a++) {
    const r = rng(seed * 101 + a), pick = (l) => l[Math.floor(r() * l.length)], shuf = (l) => [...l].sort(() => r() - 0.5);
    const sus = shuf(PEOPLE).slice(0, 6).map(([n, bio, skin, hair, style]) => ({ n, bio, skin, hair, style, color: pick(VALS.color), item: pick(VALS.item), room: pick(VALS.room), time: pick(VALS.time) }));
    const kinds = Object.keys(VALS), pool = [];
    for (const k of kinds) for (const v of VALS[k]) {
      pool.push({ claim: `the thief ${POS[k](v)}`, fit: (s) => s[k] === v });
      pool.push({ claim: `the thief ${NEG[k](v)}`, fit: (s) => s[k] !== v });
    }
    for (let i = 0; i < 60; i++) { // either/or statements
      const k1 = pick(kinds), k2 = pick(kinds.filter((k) => k !== k1)), v1 = pick(VALS[k1]), v2 = pick(VALS[k2]);
      pool.push({ claim: `either the thief ${POS[k1](v1)}, or the thief ${POS[k2](v2)}`, fit: (s) => s[k1] === v1 || s[k2] === v2 });
    }
    for (const v of VALS.color) pool.push({ claim: `the thief was in the same room as a guest wearing ${v}`, fit: (s) => sus.some((o) => o !== s && o.room === s.room && o.color === v) });
    for (const v of VALS.item) pool.push({ claim: `the thief arrived at the same time as a guest with ${ITEM_X[v]}`, fit: (s) => sus.some((o) => o !== s && o.time === s.time && o.item === v) });
    const ci = Math.floor(r() * 6), c = sus[ci];
    const T = pool.filter((cl) => cl.fit(c)), F = pool.filter((cl) => !cl.fit(c));
    for (let t = 0; t < 300; t++) {
      const set = [...shuf(T).slice(0, 5), pick(F)];
      if (new Set(set.map((x) => x.claim)).size < 6) continue;
      const fails = sus.map((s) => set.filter((cl) => !cl.fit(s)).length);
      const ok = sus.filter((s, i) => fails[i] === 1);
      // unique culprit under the one-lie rule, and at least two near-misses (suspects who contradict two statements)
      if (ok.length === 1 && ok[0] === c && fails.filter((f) => f === 2).length >= 2) {
        const who = shuf(WITNESSES);
        return { scene: SCENES[Math.floor(r() * SCENES.length)], sus, culprit: ci, solved: ok.length, clues: shuf(set).map((cl, i) => `${who[i]} ${pick(VERBS)} ${cl.claim}.`) };
      }
    }
  }
}

// ---- illustrations (inline SVG, drawn from each suspect's traits) ----
function portrait(s) {
  const col = HEX[s.color], g = [];
  g.push(`<path d="M8 150 Q10 104 60 100 Q110 104 112 150Z" fill="${col}"/><path d="M60 100 L49 150 L60 126 L71 150Z" fill="#f5efe2"/><path d="M60 100 L44 112 L52 150" stroke="#0004" fill="none"/>`);
  g.push(`<rect x="52" y="84" width="16" height="20" fill="${s.skin}"/><rect x="52" y="84" width="16" height="7" fill="#0002"/>`);
  if (s.style === 1) g.push(`<path d="M30 62 Q26 118 42 120 L78 120 Q94 118 90 62Z" fill="${s.hair}"/>`);
  g.push(`<ellipse cx="60" cy="62" rx="24" ry="28" fill="${s.skin}"/><ellipse cx="36" cy="64" rx="3" ry="5" fill="${s.skin}"/><ellipse cx="84" cy="64" rx="3" ry="5" fill="${s.skin}"/>`);
  if (s.style === 0) g.push(`<path d="M35 60 Q34 30 60 30 Q86 30 85 60 Q80 44 60 44 Q40 44 35 60Z" fill="${s.hair}"/>`);
  if (s.style === 1) g.push(`<path d="M34 62 Q32 30 60 30 Q88 30 86 62 Q76 40 56 42 Q42 44 34 62Z" fill="${s.hair}"/>`);
  if (s.style === 2) g.push(`<path d="M35 62 Q33 40 42 36 Q40 52 38 66Z M85 62 Q87 40 78 36 Q80 52 82 66Z" fill="${s.hair}"/><path d="M44 50 Q60 40 76 50" stroke="${s.hair}" stroke-width="4" fill="none"/>`);
  if (s.style === 3) g.push([[40, 40], [52, 33], [66, 33], [78, 40], [36, 52], [84, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${s.hair}"/>`).join(""));
  g.push(`<circle cx="50" cy="62" r="2.4" fill="#222"/><circle cx="70" cy="62" r="2.4" fill="#222"/><path d="M45 56 Q50 53 55 56 M65 56 Q70 53 75 56" stroke="#0007" fill="none" stroke-width="1.6"/><path d="M52 76 Q60 81 68 76" stroke="#7a3b3b" fill="none" stroke-width="2" stroke-linecap="round"/>`);
  const acc = {
    monocle: `<circle cx="70" cy="62" r="8" fill="#fff3" stroke="#d9b45a" stroke-width="2"/><path d="M77 67 Q90 90 80 112" stroke="#d9b45a" fill="none"/>`,
    pearls: Array.from({ length: 7 }, (_, i) => `<circle cx="${42 + i * 6}" cy="${100 + Math.sin((i / 6) * Math.PI) * 9}" r="3.2" fill="#f7f2ea" stroke="#0003" stroke-width=".5"/>`).join(""),
    cane: `<rect x="104" y="98" width="4" height="52" fill="#5a3b20"/><path d="M106 98 Q106 88 114 92" stroke="#d9b45a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    sunglasses: `<rect x="39" y="56" width="19" height="11" rx="5" fill="#111"/><rect x="62" y="56" width="19" height="11" rx="5" fill="#111"/><path d="M58 60 H62" stroke="#111" stroke-width="2"/>`,
    fan: `<g transform="translate(100 118)">${[-50, -25, 0, 25, 50].map((a) => `<ellipse cx="0" cy="-18" rx="6" ry="18" fill="#f4a6c0" stroke="#fff6" transform="rotate(${a})"/>`).join("")}<circle r="3" fill="#d9b45a"/></g>`,
  };
  g.push(acc[s.item]);
  return `<svg viewBox="0 0 120 150" role="img" aria-label="${s.n}, wearing ${s.color}, with ${s.item}">${g.join("")}</svg>`;
}

function banner(sc) {
  const [a, b] = sc.c, rays = Array.from({ length: 17 }, (_, i) => `<path d="M300 190 L${-200 + i * 75} -40 L${-160 + i * 75} -40Z" fill="#fff" opacity=".07"/>`).join("");
  return `<svg viewBox="0 0 600 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect width="600" height="170" fill="url(#g)"/>${rays}<g fill="#0e1424" opacity=".55"><rect x="20" y="95" width="40" height="80"/><rect x="70" y="70" width="30" height="110"/><rect x="110" y="105" width="50" height="70"/><rect x="450" y="85" width="45" height="90"/><rect x="505" y="60" width="30" height="120"/><rect x="545" y="100" width="45" height="80"/></g>
  <g transform="translate(300 62)"><path d="M-26 -12 L-14 -28 L14 -28 L26 -12 L0 26Z" fill="#fff" stroke="#d9b45a" stroke-width="3"/><path d="M-26 -12 H26 M-14 -28 L-6 -12 L0 26 L6 -12 L14 -28" stroke="#d9b45a" fill="none"/><path d="M40 -30 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#fff"/></g></svg>`;
}

// ---- state + rendering ----
const dayNum = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 15)) / 864e5) + 1; };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let S;

function start(daily) {
  const id = daily ? dayNum() : Math.floor(Math.random() * 1e6) + 1000;
  S = { daily, id, c: makeCase(id), guesses: [], marks: [], done: false, won: false };
  if (daily) { const old = load("cluele-day-" + id, null); if (old) { S.guesses = old.guesses; S.done = true; S.won = old.won; } }
  render();
}
function guess(i) {
  if (S.done || S.guesses.includes(i)) return;
  S.guesses.push(i); S.won = i === S.c.culprit; S.done = S.won || S.guesses.length >= MAX;
  if (S.done && S.daily) { save("cluele-day-" + S.id, { guesses: S.guesses, won: S.won }); stats(); }
  render(true);
}
function stats() {
  const t = load("cluele-stats", { streak: 0, last: 0, played: 0, wins: 0 });
  t.played++; if (S.won) t.wins++;
  t.streak = S.won ? (t.last === S.id - 1 || t.streak === 0 ? t.streak + 1 : 1) : 0;
  t.last = S.id; save("cluele-stats", t);
}
const share = () => `Cluele #${S.id} ${S.won ? S.guesses.length : "X"}/${MAX}\n🔍 ${S.guesses.map((g) => (g === S.c.culprit ? "🟩" : "🟥")).join("")}`;

function render(fresh) {
  const { c } = S, wrong = S.guesses.filter((g) => g !== c.culprit).length;
  const shown = S.done ? c.clues.length : Math.min(START_CLUES + wrong, c.clues.length);
  $("#meta").textContent = S.daily ? `Case no. ${S.id}` : "Practice case";
  $("#scene").innerHTML = `${banner(c.scene)}<div class="cap"><h3>${c.scene.t}</h3><p>${c.scene.n} Stolen: <b>${c.scene.loot}</b>.</p></div>`;
  $("#clues").innerHTML = `<b class="t">Witness statements · exactly one witness is lying</b><ol>${c.clues.slice(0, shown).map((t, i) => `<li${fresh && i === shown - 1 && wrong ? ' class="new"' : ""}>${t}</li>`).join("")}</ol>`;
  $("#left").textContent = S.done ? "" : `${MAX - S.guesses.length} accusations left`;
  $("#grid").innerHTML = c.sus.map((s, i) => {
    const cls = S.guesses.includes(i) ? (i === c.culprit ? "right" : "wrong") : S.done && i === c.culprit ? "right" : S.marks.includes(i) ? "out" : "";
    return `<div class="sus ${cls}" data-i="${i}">${portrait(s)}<div class="info"><b>${s.n}</b><em>${s.bio}</em>
      <div class="row"><span>Outfit</span><span>${s.color}</span></div><div class="row"><span>Seen in</span><span>${s.room}</span></div><div class="row"><span>Arrived</span><span>${s.time}</span></div>
      <button class="accuse" data-i="${i}" ${S.done || S.guesses.includes(i) ? "disabled" : ""}>Accuse</button></div></div>`;
  }).join("");
  const res = $("#result"); res.hidden = !S.done;
  if (S.done) {
    const t = load("cluele-stats", { streak: 0, played: 0, wins: 0 });
    res.innerHTML = `<h3>${S.won ? "Case closed." : "The thief slipped away."}</h3><div>The culprit was <b>${c.sus[c.culprit].n}</b>, ${c.sus[c.culprit].bio.toLowerCase()}.</div><pre>${share().split("\n")[1]}</pre>
      ${S.daily ? `<div>Streak: ${t.streak} · Solved ${t.wins} of ${t.played}</div>` : ""}<p><button id="share">Copy result</button></p>`;
    $("#share").onclick = async (e) => { try { await navigator.clipboard.writeText(share()); e.target.textContent = "Copied"; } catch { e.target.textContent = "Copy failed"; } };
  }
}

$("#grid").addEventListener("click", (e) => {
  const a = e.target.closest(".accuse"); if (a) return guess(+a.dataset.i);
  const card = e.target.closest(".sus"); if (!card || S.done) return;
  const i = +card.dataset.i; S.marks = S.marks.includes(i) ? S.marks.filter((m) => m !== i) : [...S.marks, i]; card.classList.toggle("out");
});
$("#practice").onclick = () => start(false);
$("#daily").onclick = () => start(true);
$("#how").onclick = () => $("#help").showModal();
$("#close").onclick = () => $("#help").close();
start(true);
if (!load("cluele-seen", false)) { save("cluele-seen", true); $("#help").showModal(); }
