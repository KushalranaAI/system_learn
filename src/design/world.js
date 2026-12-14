/* =========================================================================
   Lantern design system - the world: five framework-free custom elements, shared by every roadmap.
   Reference copy: design-system/design/world.js (`node design-system/sync.mjs` copies it into each app).

   <kr-world current="ml" here="03-trees" resume-href="…" resume-label="…">
       The course as a trail of places. Set `el.places = [{ id, title, href, done, total, sub? }]`
       (or a JSON `places` attribute). Nothing is locked: every stop is a link. Pip stands where you are.
   <kr-guide name="hop" mood="think" say="…">
       A character with a job: it says one thing about what is on screen, in the second person.
       Used at the top of simulations and sandboxes. Children replace `say`.
   <kr-recall world="ml" lesson-id="…" title="…" href="…" source="article">
       The end of a lesson: explain it back to Pip before you see the key points, then say honestly
       how it went. That lights the lesson's lantern and schedules the next recall (memory.js).
       Key points come from `cues` / `qa` (JSON attributes or properties) or are read from `source`.
   <kr-lantern world="ml">
       The lantern in the top bar: how many lanterns are dim, and the review session itself.
       With `href` (and `due`) it is only a link, for apps that already have their own review page.
   <kr-character name="pip" mood="happy" size="64">
       One character, on its own.

   Each renders into a shadow root and reads the shared tokens (design/tokens.css), so it follows
   the app's theme. Motion stops under prefers-reduced-motion.
   ========================================================================= */

import { CAST, CHARACTER_CSS, characterSvg, lanternSvg, localOf } from "./characters.js";
import { LANTERN_EVENT, dueOf, grade, levelOf, light, read, summary, whenText } from "./memory.js";
import { ROADMAPS, roadmapById, tileSvg, worldOf } from "./roadmaps.js";

export { CAST, characterSvg, characterInner, lanternSvg, localOf } from "./characters.js";
export * as memory from "./memory.js";

export const REVIEW_OPEN_EVENT = "kr:review-open";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ARROW = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';

const BASE_CSS = `
:host { font-family: var(--font, system-ui, sans-serif); color: var(--text, #f1eeff); }
:host([hidden]) { display: none !important; }
* { box-sizing: border-box; }
a { color: inherit; text-decoration: none; }
p { margin: 0; }
:focus-visible { outline: none; box-shadow: var(--ring, 0 0 0 3px #9d8cff59); border-radius: 8px; }
.kbtn { all: unset; box-sizing: border-box; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 38px; padding: 7px 15px; border-radius: var(--r-sm, 10px); font-size: 0.875rem; font-weight: 600; line-height: 1.25; color: var(--text, #f1eeff); background: var(--panel-2, #242347); border: 1px solid var(--line-2, #3d3b6c); box-shadow: 0 var(--lip, 3px) 0 var(--line-2, #3d3b6c); transition: transform 0.08s, box-shadow 0.08s, background 0.15s; }
.kbtn:hover { background: var(--panel-3, #302e5a); }
.kbtn:active { transform: translateY(var(--lip, 3px)); box-shadow: 0 0 0 var(--line-2, #3d3b6c); }
.kbtn:focus-visible { box-shadow: 0 var(--lip, 3px) 0 var(--line-2, #3d3b6c), var(--ring, 0 0 0 3px #9d8cff59); border-radius: var(--r-sm, 10px); }
@media (pointer: coarse) { .kbtn { min-height: 44px; } }
.kbtn.primary { background: var(--accent, #9d8cff); border-color: var(--accent, #9d8cff); color: var(--on-accent, #14112e); box-shadow: 0 var(--lip, 3px) 0 var(--accent-deep, #6a58d6); }
.kbtn.primary:hover { background: var(--accent-strong, #b9acff); }
.kbtn.primary:active { box-shadow: 0 0 0 var(--accent-deep, #6a58d6); }
.kbtn.glow { background: var(--glow, #ffb938); border-color: var(--glow, #ffb938); color: var(--on-glow, #2a1c00); box-shadow: 0 var(--lip, 3px) 0 var(--glow-deep, #c98412); }
.kbtn.glow:active { box-shadow: 0 0 0 var(--glow-deep, #c98412); }
.kbtn.quiet { background: transparent; border-color: transparent; box-shadow: none; color: var(--text-2, #cbc6e8); }
.kbtn.quiet:hover { background: var(--panel-2, #242347); }
.eyebrow { margin: 0; color: var(--muted, #9a94bf); font-size: 0.7rem; font-weight: 650; letter-spacing: 0.1em; text-transform: uppercase; }
.krl { display: block; flex: none; overflow: visible; }
${CHARACTER_CSS}
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }
`;

const sheets = new Map();
function adopt(root, css) {
  try {
    if (!sheets.has(css)) {
      const s = new CSSStyleSheet();
      s.replaceSync(css);
      sheets.set(css, s);
    }
    root.adoptedStyleSheets = [sheets.get(css)];
  } catch {
    root.innerHTML = `<style>${css}</style>`; // older browsers
  }
}
/** Replace the shadow content, keeping a fallback <style> if adopt() had to use one. */
function paint(root, html) {
  const style = root.querySelector("style");
  root.innerHTML = html;
  if (style) root.prepend(style);
}
const asList = (v) => {
  try {
    if (typeof v === "string") v = JSON.parse(v);
    return Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
};
const jsonAttr = (el, name) => asList(el.getAttribute(name));
/** A property set before the element was defined hides the class setter: move it back through the setter. */
const adoptProp = (el, name) => { if (Object.hasOwn(el, name)) { const v = el[name]; delete el[name]; el[name] = v; } };

const Base = typeof HTMLElement === "undefined" ? class {} : HTMLElement;

/* ---------- <kr-character> ---------- */
class KrCharacter extends Base {
  static observedAttributes = ["name", "mood", "size"];
  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    adopt(this.root, `:host { display: inline-block; line-height: 0; }${BASE_CSS}`);
  }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  render() {
    const name = this.getAttribute("name") || "pip";
    paint(this.root, characterSvg(name, { mood: this.getAttribute("mood") || "idle", size: Number(this.getAttribute("size")) || 64, title: this.getAttribute("aria-label") || "" }));
  }
}

/* ---------- <kr-guide> ---------- */
const BUBBLE_CSS = `
.g { display: flex; align-items: flex-end; gap: 4px; }
.who { flex: none; line-height: 0; }
.bubble { position: relative; min-width: 0; margin-bottom: 14px; padding: 10px 14px; border-radius: var(--r-lg, 20px); border-bottom-left-radius: 6px; background: var(--panel, #1b1a3a); border: 1px solid var(--line-2, #3d3b6c); color: var(--text-2, #cbc6e8); font-size: 0.9rem; line-height: 1.5; }
.bubble b.n { display: block; margin-bottom: 1px; color: var(--text, #f1eeff); font-size: 0.72rem; font-weight: 650; letter-spacing: 0.08em; text-transform: uppercase; }
`;
const GUIDE_CSS = `
:host { display: block; }
:host { container-type: inline-size; }
@container (max-width: 460px) { .who svg { width: 44px; height: 44px; } .bubble { font-size: 0.86rem; padding: 9px 12px; } }
:host([side="right"]) .g { flex-direction: row-reverse; }
:host([side="right"]) .bubble { border-bottom-left-radius: var(--r-lg, 20px); border-bottom-right-radius: 6px; }
:host([tone="good"]) .bubble { border-color: color-mix(in srgb, var(--good, #3ddc84) 45%, transparent); background: color-mix(in srgb, var(--good, #3ddc84) 7%, var(--panel, #1b1a3a)); }
:host([tone="bad"]) .bubble { border-color: color-mix(in srgb, var(--bad, #ff6b6b) 45%, transparent); background: color-mix(in srgb, var(--bad, #ff6b6b) 7%, var(--panel, #1b1a3a)); }
:host([tone="glow"]) .bubble { border-color: var(--glow-line, #ffb93859); background: color-mix(in srgb, var(--glow, #ffb938) 8%, var(--panel, #1b1a3a)); }
::slotted(a) { color: var(--accent-strong, #b9acff) !important; font-weight: 600; }
::slotted(p) { margin: 0; }
`;
class KrGuide extends Base {
  static observedAttributes = ["name", "mood", "say", "size", "label"];
  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    adopt(this.root, BASE_CSS + BUBBLE_CSS + GUIDE_CSS);
  }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  render() {
    const name = CAST[this.getAttribute("name")] ? this.getAttribute("name") : "pip";
    const label = this.getAttribute("label") ?? CAST[name].name;
    paint(
      this.root,
      `<div class="g" part="guide"><span class="who">${characterSvg(name, { mood: this.getAttribute("mood") || "idle", size: Number(this.getAttribute("size")) || 60 })}</span>` +
        `<div class="bubble" part="bubble">${label ? `<b class="n">${esc(label)}</b>` : ""}<slot>${esc(this.getAttribute("say"))}</slot></div></div>`,
    );
  }
}

/* ---------- <kr-world> ---------- */
const WORLD_CSS = `
:host { display: block; --world: #ffb938; }
.map { position: relative; border-radius: var(--r-lg, 20px); border: 1px solid var(--line, #2b2a52); background: radial-gradient(ellipse 70% 60% at 88% 0%, color-mix(in srgb, var(--world) 15%, transparent), transparent 70%), var(--bg-2, #151430); overflow: hidden; }
.top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 14px 28px; padding: 22px 24px 4px; }
.top h2 { margin: 2px 0 4px; font-family: var(--display, inherit); font-size: 1.55rem; font-weight: 600; letter-spacing: -0.015em; line-height: 1.15; color: var(--text, #f1eeff); }
.top .count { color: var(--muted, #9a94bf); font-size: 0.86rem; }
.top .count b { color: var(--glow-strong, #ffd27a); font-weight: 650; }
.say a { color: var(--accent-strong, #b9acff); font-weight: 600; }
.say a:hover { text-decoration: underline; text-underline-offset: 3px; }
.say .relight { all: unset; cursor: pointer; color: var(--glow-strong, #ffd27a); font-weight: 650; border-radius: 6px; }
.say .relight:hover { text-decoration: underline; text-underline-offset: 3px; }
.trail { position: relative; margin: 6px 0 8px; }
.trail svg.path { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.trail .way { fill: none; stroke: var(--line-2, #3d3b6c); stroke-width: 6; stroke-linecap: round; stroke-dasharray: 1 13; }
.trail .walked { fill: none; stroke: var(--glow, #ffb938); stroke-width: 6; stroke-linecap: round; opacity: 0.85; }
ol { list-style: none; margin: 0; padding: 0; }
li { position: absolute; width: 148px; margin-left: -74px; transform: translateY(-34px); }
.stop { display: flex; flex-direction: column; align-items: center; gap: 9px; text-align: center; border-radius: 14px; }
.disc { position: relative; display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: var(--panel-2, #242347); border: 2px solid var(--line-2, #3d3b6c); box-shadow: 0 5px 0 var(--line-2, #3d3b6c); color: var(--muted, #9a94bf); transition: transform 0.12s var(--spring, ease), box-shadow 0.12s; }
.stop:hover .disc { transform: translateY(-2px); box-shadow: 0 7px 0 var(--line-2, #3d3b6c); }
.stop:active .disc { transform: translateY(4px); box-shadow: 0 1px 0 var(--line-2, #3d3b6c); }
.stop.part .disc { border-color: var(--glow-line, #ffb93859); }
.stop.done .disc { background: color-mix(in srgb, var(--glow, #ffb938) 22%, var(--panel-2, #242347)); border-color: var(--glow, #ffb938); box-shadow: 0 5px 0 var(--glow-deep, #c98412); color: var(--glow-deep, #c98412); }
.stop.done:hover .disc { box-shadow: 0 7px 0 var(--glow-deep, #c98412); }
.stop.here .disc { border-color: var(--accent, #9d8cff); box-shadow: 0 5px 0 var(--accent-deep, #6a58d6), 0 0 0 5px var(--accent-soft, #9d8cff1f); }
.ring { position: absolute; inset: -7px; width: 78px; height: 78px; transform: rotate(-90deg); pointer-events: none; }
.ring circle { fill: none; stroke: var(--glow, #ffb938); stroke-width: 3.500; stroke-linecap: round; }
.num { position: absolute; right: -5px; bottom: -4px; min-width: 22px; height: 22px; padding: 0 5px; display: grid; place-items: center; border-radius: 99px; background: var(--bg-2, #151430); border: 1.500px solid var(--line-2, #3d3b6c); color: var(--text-2, #cbc6e8); font-size: 0.68rem; font-weight: 700; font-variant-numeric: tabular-nums; }
.stop.done .num { background: var(--good, #3ddc84); border-color: var(--good, #3ddc84); color: #06260f; }
.label b { display: block; color: var(--text, #f1eeff); font-size: 0.84rem; font-weight: 600; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.label small { display: block; margin-top: 2px; color: var(--muted, #9a94bf); font-size: 0.74rem; font-variant-numeric: tabular-nums; }
.stop.here .label b { color: var(--accent-strong, #b9acff); }
.pip { position: absolute; left: 50%; top: -47px; margin-left: -26px; pointer-events: none; }
.goal { position: absolute; pointer-events: none; transform: translate(-50%, -100%); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (max-width: 560px) { .top { padding: 18px 16px 0; } .top h2 { font-size: 1.3rem; } li { width: 128px; margin-left: -64px; } }
`;
class KrWorld extends Base {
  static observedAttributes = ["current", "here", "places", "resume-href", "resume-label"];
  #places = [];
  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    adopt(this.root, BASE_CSS + BUBBLE_CSS + WORLD_CSS);
    this.layout = this.layout.bind(this);
    this.refresh = () => this.isConnected && this.render();
  }
  get places() { return this.#places; }
  set places(v) { this.#places = asList(v) ?? []; if (this.isConnected) this.render(); }
  connectedCallback() {
    adoptProp(this, "places");
    this.render();
    this.ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(this.layout);
    this.ro?.observe(this);
    window.addEventListener(LANTERN_EVENT, this.refresh);
  }
  disconnectedCallback() {
    this.ro?.disconnect();
    window.removeEventListener(LANTERN_EVENT, this.refresh);
  }
  attributeChangedCallback(name) {
    if (!this.isConnected) return;
    if (name === "places") this.#places = jsonAttr(this, "places") ?? this.#places;
    this.render();
  }
  render() {
    const id = this.getAttribute("current");
    const world = worldOf(id);
    const road = roadmapById(id);
    const places = this.#places.length ? this.#places : (jsonAttr(this, "places") ?? []);
    this.#places = places;
    this.style.setProperty("--world", world.hue);
    const wanted = this.getAttribute("here");
    let here = places.findIndex((p) => String(p.id) === wanted);
    if (here < 0) here = places.findIndex((p) => (p.done ?? 0) < (p.total ?? 1));
    if (here < 0) here = places.length - 1;
    this.hereAt = here; // not `here`: that is an attribute, and React writes props to same-named fields
    const mem = summary(read(), Date.now(), id);
    const allDone = places.length > 0 && places.every((p) => (p.done ?? 0) >= (p.total ?? 1));
    const href = this.getAttribute("resume-href"), label = this.getAttribute("resume-label");
    const local = CAST[world.local];

    let say;
    if (mem.due > 0) say = `${mem.due === 1 ? "One lantern has" : `${mem.due} lanterns have`} gone dim. <button class="relight" type="button">Relight ${mem.due === 1 ? "it" : "them"} first</button>: a minute of recall now saves re-reading later.${href ? ` Then: <a href="${esc(href)}">${esc(label || "continue")}</a>.` : ""}`;
    else if (allDone) say = `You have walked the whole trail. ${mem.total ? "Your lanterns will dim one by one; I will tell you when." : "Come back any time."}`;
    else if (href) say = `${here > 0 || (places[here]?.done ?? 0) > 0 ? "Welcome back. Next up:" : `This is ${esc(world.place)}. ${esc(local.name)} is ${esc(local.is)} and lives here. Start with:`} <a href="${esc(href)}">${esc(label || "the first lesson")}</a>`;
    else say = `This is ${esc(world.place)}. ${esc(local.name)}, ${esc(local.is)}, lives here. Pick any stop: nothing is locked.`;

    const stops = places.map((p, i) => {
      const total = Math.max(1, Number(p.total ?? 1)), done = Math.min(total, Math.max(0, Number(p.done ?? 0)));
      const state = done >= total ? "done" : done > 0 ? "part" : "new";
      const ring = state === "part" ? `<svg class="ring" viewBox="0 0 78 78" aria-hidden="true"><circle cx="39" cy="39" r="36" pathLength="100" stroke-dasharray="${Math.round((done / total) * 100)} 100"/></svg>` : "";
      const status = state === "done" ? "finished" : total > 1 ? `${done} of ${total} done` : state === "part" ? "started" : "not started";
      return `<li><a class="stop ${state}${i === here ? " here" : ""}" href="${esc(p.href || "#")}"${i === here ? ' aria-current="step"' : ""}>
        <span class="disc">${i === here ? `<span class="pip">${characterSvg("pip", { size: 52, mood: allDone ? "happy" : "idle" })}</span>` : ""}${ring}${lanternSvg(state === "done" ? 1 : state === "part" ? 0.5 : 0, 30)}<span class="num">${state === "done" ? CHECK : esc(p.num ?? i + 1)}</span></span>
        <span class="label"><b>${esc(p.title)}</b><small>${total > 1 ? `${done}/${total}` : ""}${total > 1 && p.sub ? " · " : ""}${esc(p.sub ?? "")}</small><span class="sr">, ${status}${i === here ? ", you are here" : ""}</span></span>
      </a></li>`;
    });

    paint(
      this.root,
      `<nav class="map" aria-label="${esc(road?.name ?? "Course")} map">
        <div class="top">
          <div><p class="eyebrow">${esc(road?.name ?? "The trail")}</p><h2>${esc(world.place)}</h2>
            <p class="count">${places.length} ${places.length === 1 ? "stop" : "stops"}${mem.total ? ` · <b>${mem.lit}</b> of ${mem.total} ${mem.total === 1 ? "lantern" : "lanterns"} lit` : ""}</p></div>
          <div class="g" style="flex:1 1 320px;max-width:540px"><span class="who">${characterSvg("pip", { size: 64, mood: mem.due > 0 ? "think" : allDone ? "happy" : "idle" })}</span><div class="bubble say"><b class="n">Pip</b>${say}</div></div>
        </div>
        <div class="trail"><svg class="path" aria-hidden="true"><path class="way"/><path class="walked"/></svg><ol>${stops.join("")}</ol>
          <span class="goal">${characterSvg(world.local, { size: 58, mood: allDone ? "happy" : "idle" })}</span></div>
      </nav>`,
    );
    this.root.querySelector(".relight")?.addEventListener("click", () => window.dispatchEvent(new CustomEvent(REVIEW_OPEN_EVENT, { detail: { world: id } })));
    this.layout();
  }
  /** A serpentine: left to right, then back, so the walk reads as one continuous trail at any width. */
  layout() {
    const trail = this.root.querySelector(".trail");
    if (!trail) return;
    const items = [...trail.querySelectorAll("li")];
    const W = trail.clientWidth;
    if (!W || !items.length) return;
    const narrow = W < 560;
    const cell = narrow ? 132 : 164, rowH = narrow ? 150 : 158, padX = narrow ? 6 : 28, top = 86;
    const cols = Math.max(2, Math.min(6, items.length, Math.floor((W - padX * 2) / cell)));
    const colW = (W - padX * 2) / cols;
    const pts = items.map((li, i) => {
      const r = Math.floor(i / cols), k = i % cols, c = r % 2 ? cols - 1 - k : k;
      const x = padX + (c + 0.5) * colW, y = top + r * rowH + (c % 2 ? 16 : 0);
      li.style.left = `${x}px`;
      li.style.top = `${y}px`;
      return [x, y];
    });
    const rows = Math.ceil(items.length / cols);
    trail.style.height = `${top + (rows - 1) * rowH + 110}px`;
    const seg = (a, b) => {
      if (Math.abs(a[1] - b[1]) > rowH / 2) {
        const out = a[0] > W / 2 ? 1 : -1, bend = Math.min(colW * 0.42, 70) * out; // a U-turn at the end of a row
        return `C${a[0] + bend} ${a[1]} ${b[0] + bend} ${b[1]} ${b[0]} ${b[1]}`;
      }
      const mx = (a[0] + b[0]) / 2;
      return `C${mx} ${a[1]} ${mx} ${b[1]} ${b[0]} ${b[1]}`;
    };
    const d = (n) => (n < 1 ? "" : `M${pts[0][0]} ${pts[0][1]}` + pts.slice(1, n + 1).map((p, i) => seg(pts[i], p)).join(""));
    trail.querySelector(".way").setAttribute("d", d(pts.length - 1));
    trail.querySelector(".walked").setAttribute("d", d(Math.max(0, this.hereAt)));
    const last = pts[pts.length - 1], goal = trail.querySelector(".goal");
    const side = (Math.floor((pts.length - 1) / cols) % 2 ? -1 : 1) * (last[0] + 96 > W ? -1 : 1) * (last[0] - 96 < 0 ? -1 : 1);
    goal.style.left = `${last[0] + 62 * side}px`;
    goal.style.top = `${last[1] + 30}px`;
    goal.style.display = cols * colW < 300 ? "none" : "";
  }
}

/* ---------- key points from a lesson ---------- */
const SUMMARY_H = /^(key takeaways?|takeaways?|revise in 60 seconds|summary|recap|in short|tl;?dr|what to remember|things to remember|remember)\b/i;
const SKIP_H = /^(check yourself|practice|try it|exercises?|quiz|quick check|next|what'?s next|sources?|references?|further reading|in everyday life|go deeper|resources|key takeaways?|summary|recap|revise in 60 seconds|wrong vs right)\b/i;
const tidy = (s) => String(s ?? "").replace(/\s+/g, " ").replace(/^[\d.)\s]+(?=\D)/, "").trim();

/** { cues, qa } read from rendered lesson HTML: its own Q&A blocks and takeaways first, its headings last. */
export function cuesFromElement(el) {
  if (!el) return { cues: [], qa: [] };
  const qa = [...el.querySelectorAll("details")]
    .map((d) => {
      const q = tidy(d.querySelector("summary")?.textContent);
      const copy = d.cloneNode(true);
      copy.querySelector("summary")?.remove();
      return [q, tidy(copy.textContent)];
    })
    .filter(([q, a]) => q.length > 12 && a.length > 3 && !/^(answer|solution|hint|show|reveal)\b/i.test(q));
  const heads = [...el.querySelectorAll("h2, h3")];
  let cues = [];
  const sum = heads.find((h) => SUMMARY_H.test(tidy(h.textContent)));
  if (sum) {
    for (let n = sum.nextElementSibling; n && !/^H[1-3]$/.test(n.tagName); n = n.nextElementSibling) cues.push(...[...n.querySelectorAll("li")].map((li) => tidy(li.textContent)));
  }
  if (cues.length < 2) cues = heads.filter((h) => h.tagName === "H2").map((h) => tidy(h.textContent)).filter((t) => t && !SKIP_H.test(t));
  return { cues: cues.slice(0, 6), qa: qa.slice(0, 3) };
}

/** The same, from lesson Markdown, for apps that do not have the lesson in the DOM when the card shows. */
export function cuesFromMarkdown(md) {
  const text = String(md ?? "").replace(/```[\s\S]*?```/g, "");
  const plain = (s) => tidy(s.replace(/<[^>]+>/g, " ").replace(/[*_`#>]|\[([^\]]+)\]\([^)]*\)/g, (m, t) => t ?? ""));
  const qa = [...text.matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)]
    .map((m) => [plain(m[1]), plain(m[2])])
    .filter(([q, a]) => q.length > 12 && a.length > 3 && !/^(answer|solution|hint|show|reveal)\b/i.test(q));
  const lines = text.split(/\r?\n/);
  let cues = [];
  const at = lines.findIndex((l) => /^#{2,3}\s/.test(l) && SUMMARY_H.test(plain(l)));
  if (at >= 0) for (let i = at + 1; i < lines.length && !/^#{1,3}\s/.test(lines[i]); i++) if (/^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) cues.push(plain(lines[i].replace(/^\s*([-*+]|\d+[.)])\s+/, "")));
  if (cues.length < 2) cues = lines.filter((l) => /^##\s/.test(l)).map(plain).filter((t) => t && !SKIP_H.test(t));
  return { cues: cues.slice(0, 6), qa: qa.slice(0, 3) };
}

/* ---------- <kr-recall> ---------- */
const CARD_CSS = `
:host { display: block; }
.card { border-radius: var(--r-lg, 20px); border: 1px solid var(--glow-line, #ffb93859); background: linear-gradient(180deg, var(--glow-soft, #ffb9381f), transparent 130px), var(--panel, #1b1a3a); padding: 20px 22px 22px; }
.head { display: flex; align-items: flex-end; gap: 6px; margin-bottom: 14px; }
.head .bubble { position: relative; margin-bottom: 12px; padding: 10px 14px; border-radius: var(--r-lg, 20px); border-bottom-left-radius: 6px; background: var(--bg-2, #151430); border: 1px solid var(--line-2, #3d3b6c); color: var(--text-2, #cbc6e8); font-size: 0.92rem; line-height: 1.5; }
.head .bubble b { color: var(--text, #f1eeff); }
h3 { margin: 0 0 6px; font-family: var(--display, inherit); font-size: 1.2rem; font-weight: 600; letter-spacing: -0.01em; color: var(--text, #f1eeff); }
.q { margin: 0 0 12px; color: var(--text, #f1eeff); font-size: 1rem; line-height: 1.5; font-weight: 550; }
.hint { color: var(--muted, #9a94bf); font-size: 0.82rem; line-height: 1.5; }
textarea { display: block; width: 100%; min-height: 84px; margin: 10px 0 6px; padding: 10px 12px; resize: vertical; font: inherit; font-size: 0.92rem; line-height: 1.5; color: var(--text, #f1eeff); background: var(--bg-2, #151430); border: 1px solid var(--line-2, #3d3b6c); border-radius: var(--r, 14px); }
textarea:focus { outline: none; border-color: var(--accent, #9d8cff); box-shadow: var(--ring, 0 0 0 3px #9d8cff59); }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 14px; }
.row .hint { flex: 1 1 180px; }
ul.cues { margin: 10px 0 0; padding: 0; list-style: none; display: grid; gap: 8px; }
ul.cues li { display: grid; grid-template-columns: 20px 1fr; gap: 8px; align-items: start; padding: 9px 12px; border-radius: var(--r-sm, 10px); background: var(--bg-2, #151430); border: 1px solid var(--line, #2b2a52); color: var(--text-2, #cbc6e8); font-size: 0.9rem; line-height: 1.45; }
ul.cues li::before { content: ""; width: 8px; height: 8px; margin: 6px 0 0 4px; border-radius: 50%; background: var(--glow, #ffb938); }
.mine { margin: 10px 0 0; padding: 9px 12px; border-left: 3px solid var(--accent-line, #9d8cff55); color: var(--text-2, #cbc6e8); font-size: 0.9rem; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
.ans { margin: 10px 0 0; padding: 11px 14px; border-radius: var(--r-sm, 10px); background: var(--bg-2, #151430); border: 1px solid var(--line, #2b2a52); color: var(--text-2, #cbc6e8); font-size: 0.92rem; line-height: 1.55; }
.lit { display: flex; align-items: center; gap: 12px; }
.lit p { color: var(--text-2, #cbc6e8); font-size: 0.92rem; line-height: 1.5; }
.lit b { color: var(--glow-strong, #ffd27a); }
.lit .again { all: unset; cursor: pointer; margin-left: auto; color: var(--muted, #9a94bf); font-size: 0.82rem; font-weight: 600; border-radius: 6px; white-space: nowrap; }
.lit .again:hover { color: var(--text, #f1eeff); }
@media (max-width: 560px) { .card { padding: 16px; } .lit { flex-wrap: wrap; } }
`;
class KrRecall extends Base {
  static observedAttributes = ["lesson-id", "title", "world"];
  cues = null;
  qa = null;
  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    adopt(this.root, BASE_CSS + CARD_CSS);
    this.state = "ask";
  }
  connectedCallback() { this.reset(); }
  attributeChangedCallback(name, a, b) { if (this.isConnected && a !== b && name === "lesson-id") this.reset(); }
  get key() { return `${this.getAttribute("world") || "x"}:${this.getAttribute("lesson-id") || ""}`; }
  reset() {
    const item = read()[this.key];
    this.state = item && item.due > Date.now() ? "lit" : "ask";
    this.item = item ?? null;
    this.mine = "";
    this.render();
  }
  material() {
    const sel = this.getAttribute("source");
    const src = sel ? (this.closest(sel) ?? document.querySelector(sel)) : (this.closest("article, main") ?? this.parentElement);
    const found = cuesFromElement(src);
    return { cues: asList(this.cues) ?? jsonAttr(this, "cues") ?? found.cues, qa: asList(this.qa) ?? jsonAttr(this, "qa") ?? found.qa };
  }
  finish(ok) {
    const m = this.material();
    this.item = light(this.key, { world: this.getAttribute("world") || "", title: this.getAttribute("title") || document.title, href: this.getAttribute("href") || location.href, cues: m.cues, qa: m.qa }, ok, this.sure);
    this.ok = ok;
    this.state = "done";
    this.render();
    this.dispatchEvent(new CustomEvent("kr-recalled", { bubbles: true, composed: true, detail: { ok, sure: this.sure, id: this.getAttribute("lesson-id") } }));
  }
  render() {
    const title = this.getAttribute("title") || "this lesson";
    const head = (mood, text) => `<div class="head"><span>${characterSvg("pip", { size: 60, mood })}</span><div class="bubble">${text}</div></div>`;
    let html;
    if (this.state === "lit") {
      html = `<div class="lit">${lanternSvg(1, 34)}<p><b>This lantern is lit.</b> Pip will ask you about it again ${whenText(this.item.due, Date.now())}.</p><button class="again" type="button">Recall it now</button></div>`;
    } else if (this.state === "ask") {
      html =
        head("think", `<b>Before you go, tell me.</b> Don't scroll back up. Looking at the answer feels like knowing it; pulling it out of your own head is what makes it stay.`) +
        `<p class="q">In your own words: what is <i>${esc(title)}</i> about, and why does it matter?</p>
        <label class="hint" for="mine">Type it, or just say it out loud. Nobody checks this but you.</label>
        <textarea id="mine" placeholder="Explain it the way you would to a friend who missed this lesson…"></textarea>
        <div class="row"><span class="hint">How sure are you that you have it?</span><button class="kbtn" type="button" data-sure="0">Not sure, show me</button><button class="kbtn primary" type="button" data-sure="1">Sure, show me</button></div>`;
    } else if (this.state === "reveal") {
      const { cues } = this.material();
      html =
        head("idle", `<b>Now compare.</b> These are the lesson's key points. Be honest with yourself; a miss today is what makes it stick next time.`) +
        (this.mine ? `<p class="hint">You said</p><p class="mine">${esc(this.mine)}</p>` : "") +
        (cues.length ? `<ul class="cues">${cues.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : `<p class="hint">Scroll back through the lesson and check what you said against it.</p>`) +
        `<div class="row"><span class="hint">Did you have the main points?</span><button class="kbtn" type="button" data-ok="0">I missed some</button><button class="kbtn glow" type="button" data-ok="1">${CHECK} I had it</button></div>`;
    } else {
      const when = whenText(this.item.due, Date.now());
      const text = this.ok
        ? this.sure
          ? `<b>Lantern lit.</b> You knew it and you knew that you knew it. I'll ask you again ${when}, just before it starts to fade.`
          : `<b>Lantern lit.</b> You had it even though you weren't sure, so trust yourself a little more. I'll ask again ${when}.`
        : this.sure
          ? `<b>Lantern lit, a little dim.</b> Being sure and missing it is the most useful miss there is: now you know exactly what to fix. I'll ask again ${when}.`
          : `<b>Lantern lit, a little dim.</b> That is fine. Skim the points you missed once more; I'll ask again ${when}, and it will be easier.`;
      html = head(this.ok ? "happy" : "idle", text);
    }
    paint(this.root, `<section class="card" aria-label="Recall this lesson">${html}</section>`);
    if (this.state === "lit") this.root.querySelector(".again").addEventListener("click", () => { this.state = "ask"; this.render(); });
    this.root.querySelectorAll("[data-sure]").forEach((b) => b.addEventListener("click", () => {
      this.sure = b.dataset.sure === "1";
      this.mine = this.root.querySelector("textarea")?.value.trim() ?? "";
      this.state = "reveal";
      this.render();
      this.root.querySelector("[data-ok]")?.focus({ preventScroll: true });
    }));
    this.root.querySelectorAll("[data-ok]").forEach((b) => b.addEventListener("click", () => this.finish(b.dataset.ok === "1")));
  }
}

/* ---------- <kr-lantern> ---------- */
const LANTERN_CSS = `
:host { display: inline-flex; position: relative; flex: none; }
.btn { all: unset; box-sizing: border-box; cursor: pointer; position: relative; display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 10px 0 8px; border-radius: var(--r-sm, 10px); color: var(--muted, #9a94bf); font-size: 0.9rem; font-weight: 500; white-space: nowrap; transition: color 0.15s, background 0.15s; }
.btn:hover, .btn[aria-expanded="true"] { color: var(--text, #f1eeff); background: var(--panel, #1b1a3a); }
.btn:focus-visible { box-shadow: var(--ring, 0 0 0 3px #9d8cff59); }
.btn .krl { color: currentColor; }
.btn.due { color: var(--glow-strong, #ffd27a); }
.badge { min-width: 18px; height: 18px; padding: 0 5px; display: inline-grid; place-items: center; border-radius: 99px; background: var(--glow, #ffb938); color: var(--on-glow, #2a1c00); font-size: 0.7rem; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
:host([label="none"]) .label { display: none; }
@media (max-width: 1180px) { .label { display: none; } }
@media (pointer: coarse) { .btn { height: 40px; min-width: 40px; justify-content: center; } }
.panel { position: fixed; inset: auto; margin: 0; padding: 0; width: min(420px, calc(100vw - 24px)); max-height: min(640px, calc(100vh - 76px)); overflow: auto; overscroll-behavior: contain; border: 1px solid var(--line-2, #3d3b6c); border-radius: var(--r-lg, 20px); background: var(--bg-2, #151430); color: var(--text, #f1eeff); box-shadow: var(--shadow-lg, 0 24px 60px #05041499); z-index: 1000; }
.panel:not([popover]) { display: none; }
.panel:not([popover]).open { display: block; }
.top { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--line, #2b2a52); background: var(--panel, #1b1a3a); }
.top b { display: block; font-family: var(--display, inherit); font-size: 1.05rem; }
.top small { display: block; color: var(--muted, #9a94bf); font-size: 0.78rem; }
.top small i { font-style: normal; color: var(--glow-strong, #ffd27a); font-weight: 650; }
.body { padding: 16px; }
.from { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; color: var(--muted, #9a94bf); font-size: 0.78rem; }
.from .tile { border-radius: 7px; flex: none; }
.from .tile .f { fill: #1c1838; stroke: none; }
.from .of { margin-left: auto; font-variant-numeric: tabular-nums; }
.empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 8px 8px; text-align: center; color: var(--text-2, #cbc6e8); font-size: 0.92rem; line-height: 1.5; }
.empty b { color: var(--text, #f1eeff); font-family: var(--display, inherit); font-size: 1.1rem; }
.open { display: inline-flex; align-items: center; gap: 4px; margin-top: 10px; color: var(--accent-strong, #b9acff); font-size: 0.84rem; font-weight: 600; border-radius: 6px; }
.open:hover { text-decoration: underline; text-underline-offset: 3px; }
`;
class KrLantern extends Base {
  static observedAttributes = ["world", "due", "href"];
  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    adopt(this.root, BASE_CSS + CARD_CSS.replace(":host { display: block; }", "") + LANTERN_CSS);
    this.sync = () => this.isConnected && this.paintButton();
    this.openFor = () => this.open();
    this.place = this.place.bind(this);
    this.onOutside = (e) => { if (!e.composedPath().includes(this)) this.close(); };
    this.onKey = (e) => { if (e.key === "Escape") this.close(true); };
  }
  connectedCallback() {
    this.render();
    window.addEventListener(LANTERN_EVENT, this.sync);
    window.addEventListener(REVIEW_OPEN_EVENT, this.openFor);
    window.addEventListener("resize", this.place);
  }
  disconnectedCallback() {
    window.removeEventListener(LANTERN_EVENT, this.sync);
    window.removeEventListener(REVIEW_OPEN_EVENT, this.openFor);
    window.removeEventListener("resize", this.place);
    this.close();
  }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  /** With `href` the app runs its own review page; we only show its count. */
  get external() { return this.hasAttribute("href"); }
  counts() {
    if (this.external) return { due: Math.max(0, Number(this.getAttribute("due")) || 0), lit: 0, total: 0, next: null };
    return summary(read(), Date.now());
  }
  render() {
    const pop = !this.external && "popover" in HTMLElement.prototype;
    this.pop = pop;
    const tag = this.external ? "a" : "button";
    paint(
      this.root,
      `<${tag} class="btn" part="button" ${this.external ? `href="${esc(this.getAttribute("href"))}"` : `type="button" aria-expanded="false" aria-controls="kr-lp" ${pop ? 'popovertarget="kr-lp"' : ""}`}></${tag}>` +
        (this.external ? "" : `<div class="panel" id="kr-lp" role="dialog" aria-label="Your lanterns" ${pop ? 'popover="auto"' : ""}></div>`),
    );
    this.btn = this.root.querySelector(".btn");
    this.panel = this.root.querySelector(".panel");
    this.paintButton();
    if (!this.panel) return;
    if (pop) {
      this.panel.addEventListener("beforetoggle", (e) => { if (e.newState === "open") { this.start(); this.place(true); } });
      this.panel.addEventListener("toggle", (e) => this.btn.setAttribute("aria-expanded", String(e.newState === "open")));
    } else {
      this.btn.addEventListener("click", () => (this.isOpen() ? this.close(true) : this.open()));
    }
  }
  paintButton() {
    if (!this.btn) return;
    const c = this.counts();
    this.btn.className = `btn${c.due ? " due" : ""}`;
    this.btn.title = c.due ? `${c.due} ${c.due === 1 ? "lantern is" : "lanterns are"} dim: recall ${c.due === 1 ? "it" : "them"} now` : "Your lanterns: what you have learned and when to recall it";
    this.btn.setAttribute("aria-label", c.due ? `Review: ${c.due} due` : "Review");
    this.btn.innerHTML = `${lanternSvg(c.due ? 0.5 : c.total ? 1 : 0, 20)}<span class="label" part="label">Review</span>${c.due ? `<span class="badge">${c.due > 99 ? "99+" : c.due}</span>` : ""}`;
  }
  isOpen() { return this.pop ? this.panel?.matches(":popover-open") : this.panel?.classList.contains("open"); }
  open() {
    if (this.external) { location.href = this.btn.href; return; }
    if (this.isOpen()) return;
    if (this.pop) { this.panel.showPopover(); return; }
    this.start();
    this.panel.classList.add("open");
    this.place(true);
    this.btn.setAttribute("aria-expanded", "true");
    document.addEventListener("keydown", this.onKey);
    document.addEventListener("pointerdown", this.onOutside, true);
  }
  close(refocus = false) {
    if (!this.panel || this.pop) return;
    this.panel.classList.remove("open");
    this.btn?.setAttribute("aria-expanded", "false");
    document.removeEventListener("keydown", this.onKey);
    document.removeEventListener("pointerdown", this.onOutside, true);
    if (refocus) this.btn?.focus();
  }
  place(force = false) {
    if (!this.panel || !(force === true || this.isOpen())) return;
    const b = this.btn.getBoundingClientRect(), vw = document.documentElement.clientWidth, w = Math.min(420, vw - 24);
    const left = b.left + b.width / 2 > vw / 2 ? b.right - w : b.left;
    this.panel.style.left = `${Math.max(12, Math.min(left, vw - w - 12))}px`;
    this.panel.style.top = `${Math.round(b.bottom + 8)}px`;
  }
  /** A session is the lanterns due right now, mixed across roadmaps, capped so it stays a few minutes. */
  start() {
    this.queue = dueOf(read(), Date.now());
    this.at = 0;
    this.phase = "ask";
    this.results = [];
    this.fill();
  }
  fill() {
    const c = summary(read(), Date.now());
    const top = `<div class="top">${characterSvg("pip", { size: 44, mood: this.queue.length && this.at >= this.queue.length ? "happy" : "idle" })}<span><b>Your lanterns</b><small>${c.total ? `<i>${c.lit}</i> lit · ${c.due} dim` : "Each one is a lesson you can explain"}</small></span></div>`;
    const item = this.queue[this.at];
    let body;
    if (!item) {
      const did = this.results.length, good = this.results.filter(Boolean).length;
      body = !c.total
        ? `<div class="empty">${lanternSvg(0, 44)}<b>No lanterns yet</b><p>Finish a lesson and explain it back to Pip. That lights your first lantern, and Pip will bring it back here just before you would forget it.</p></div>`
        : did
          ? `<div class="empty">${lanternSvg(1, 44)}<b>${good === did ? "All relit" : `${good} of ${did} relit`}</b><p>${good === did ? "Every one came back." : "The ones you missed come back sooner. That is the system working, not you failing."}${c.due ? ` ${c.due} more ${c.due === 1 ? "is" : "are"} dim when you want ${c.due === 1 ? "it" : "them"}.` : c.next ? ` The next one dims ${whenText(c.next, Date.now())}.` : ""}</p>${c.due ? '<button class="kbtn primary" type="button" data-more>Keep going</button>' : ""}</div>`
          : `<div class="empty">${lanternSvg(1, 44)}<b>Every lantern is lit</b><p>Nothing to recall right now.${c.next ? ` The next one dims ${whenText(c.next, Date.now())}.` : ""} Go learn something new.</p></div>`;
    } else {
      const road = roadmapById(item.w);
      const pair = item.q?.length ? item.q[(item.n ?? 0) % item.q.length] : null;
      const from = `<div class="from">${road ? tileSvg(road.id, 20) : ""}<span>${esc(road?.name ?? "")}${road ? " · " : ""}${esc(item.t)}</span><span class="of">${this.at + 1} of ${this.queue.length}</span></div>`;
      if (this.phase === "ask") {
        body = from +
          `<p class="q">${pair ? esc(pair[0]) : `What do you remember about <i>${esc(item.t)}</i>? Name its main ideas before you look.`}</p>
          <p class="hint">Answer in your head or out loud first. Then say how sure you are.</p>
          <div class="row"><button class="kbtn" type="button" data-sure="0">Not sure, show me</button><button class="kbtn primary" type="button" data-sure="1">Sure, show me</button></div>`;
      } else {
        body = from +
          `<p class="q">${pair ? esc(pair[0]) : `<i>${esc(item.t)}</i>`}</p>` +
          (pair ? `<p class="ans">${esc(pair[1])}</p>` : item.c?.length ? `<ul class="cues">${item.c.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="hint">Open the lesson and check yourself against it.</p>`) +
          (item.h ? `<a class="open" href="${esc(item.h)}">Open the lesson ${ARROW}</a>` : "") +
          `<div class="row"><span class="hint">Did you have it?</span><button class="kbtn" type="button" data-ok="0">I missed it</button><button class="kbtn glow" type="button" data-ok="1">${CHECK} I had it</button></div>`;
      }
    }
    this.panel.innerHTML = `${top}<div class="body">${body}</div>`;
    this.panel.querySelectorAll("[data-sure]").forEach((b) => b.addEventListener("click", () => { this.sure = b.dataset.sure === "1"; this.phase = "show"; this.fill(); this.panel.querySelector("[data-ok]")?.focus({ preventScroll: true }); }));
    this.panel.querySelectorAll("[data-ok]").forEach((b) => b.addEventListener("click", () => {
      const ok = b.dataset.ok === "1";
      grade(item.id, ok, this.sure);
      this.results.push(ok);
      this.at += 1;
      this.phase = "ask";
      this.fill();
      this.panel.querySelector("button")?.focus({ preventScroll: true });
    }));
    this.panel.querySelector("[data-more]")?.addEventListener("click", () => this.start());
  }
}

/* ---------- <kr-desktop-only> ---------- */
const WIDE_CSS = `
:host { display: contents; }
dialog { box-sizing: border-box; width: min(430px, calc(100vw - 28px)); max-height: calc(100dvh - 28px); margin: auto; padding: 20px; overflow: auto; border-radius: var(--r-lg, 20px); border: 1px solid var(--line-2, #3d3b6c); background: var(--panel, #1b1a3a); color: var(--text, #f1eeff); box-shadow: var(--shadow, 0 18px 50px rgba(0,0,0,.45)); font-family: var(--font, system-ui, sans-serif); }
dialog::backdrop { background: color-mix(in srgb, var(--bg, #100f24) 90%, transparent); backdrop-filter: blur(6px); }
h2 { margin: 12px 0 6px; font-family: var(--display, inherit); font-size: 1.3rem; font-weight: 600; letter-spacing: -0.01em; line-height: 1.2; }
p { margin: 0 0 16px; color: var(--text-2, #cbc6e8); font-size: 0.94rem; line-height: 1.55; }
.row { display: flex; flex-wrap: wrap; gap: 10px; }
.row > * { flex: 1 1 150px; text-align: center; }
a.kbtn { text-decoration: none; }
`;
/**
 * A page section that needs a wide screen (a canvas, panes side by side). Below `min` pixels it opens a
 * dialog that says so, with a way back and a way to carry on anyway. It never blocks a wide screen.
 */
class KrDesktopOnly extends Base {
  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    adopt(this.root, BASE_CSS + WIDE_CSS);
    this.check = this.check.bind(this);
  }
  connectedCallback() {
    this.leaving = false;
    this.mq = matchMedia(`(max-width: ${(Number(this.getAttribute("min")) || 900) - 1}px)`);
    this.mq.addEventListener("change", this.check);
    const what = this.getAttribute("what") || "This section";
    const back = this.getAttribute("back-href");
    paint(
      this.root,
      `<dialog aria-labelledby="t">${characterSvg("pip", { size: 64, mood: "think" })}<h2 id="t">${esc(what)} needs a bigger screen</h2>` +
        `<p>It is built for a wide window and a mouse: panels side by side and things to drag. Open this page on a laptop or desktop. The lessons and simulations work fine on this screen.</p>` +
        `<div class="row">${back ? `<a class="kbtn primary" href="${esc(back)}">${esc(this.getAttribute("back-label") || "Back to the lessons")}</a>` : ""}<button class="kbtn" type="button">Show it anyway</button></div></dialog>`,
    );
    const d = this.root.querySelector("dialog");
    d.querySelector("button").addEventListener("click", () => d.close());
    // closed by the learner (button or Esc) while the screen is still small: do not ask again this session
    d.addEventListener("close", () => { if (!this.leaving && this.mq.matches) try { sessionStorage.setItem(this.key, "1"); } catch { /* private mode */ } });
    this.check();
  }
  disconnectedCallback() {
    this.leaving = true;
    this.mq?.removeEventListener("change", this.check);
    this.root.querySelector("dialog")?.close();
  }
  get key() { return `kr:wide:${location.pathname}:${this.getAttribute("what") || ""}`; }
  check() {
    const d = this.root.querySelector("dialog");
    if (!d) return;
    let dismissed = false;
    try { dismissed = !!sessionStorage.getItem(this.key); } catch { /* private mode */ }
    const want = this.mq.matches && !dismissed;
    if (want && !d.open) d.showModal();
    else if (!want && d.open) d.close();
  }
}

if (typeof window !== "undefined" && window.customElements) {
  for (const [tag, cls] of [["kr-character", KrCharacter], ["kr-guide", KrGuide], ["kr-world", KrWorld], ["kr-recall", KrRecall], ["kr-lantern", KrLantern], ["kr-desktop-only", KrDesktopOnly]]) {
    if (!customElements.get(tag)) customElements.define(tag, cls);
  }
}

export { ROADMAPS, worldOf };
