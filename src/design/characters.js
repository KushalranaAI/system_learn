/* =========================================================================
   Lantern design system - the cast.

   Ten characters drawn from four primitives (circle, rounded rectangle, capsule, triangle), flat fills,
   one ink colour for every face. Each one has a job; none is decoration (DESIGN.md, "Characters"):

   - pip     the firefly. The family guide. Asks you to explain a lesson back, keeps your lanterns.
   - a local for each roadmap, who IS the thing that course is about and so appears inside its
     simulations and sandboxes: boxy (an object), kit (a toolbox), dot (a data point), tok (a token),
     fetch (a retriever), relay (an agent), hop (a network packet), req (a request), tick (an order ticket).

   characterSvg(name, { mood, size, title })   a complete <svg> string
   characterInner(name, { mood, mini })        the drawing only, in a 120 x 120 box, for nesting inside
                                               another <svg> (e.g. a packet moving along an edge)
   CHARACTER_CSS                               blink + breathe; include once per document or shadow root

   Framework-free and DOM-free: these are string builders, safe to call during server rendering.
   ========================================================================= */

export const INK = "#211d3f";
const BLUSH = "#ff6f8e";

/** name, what it is, and the roadmap it lives in (null = the whole family). */
export const CAST = Object.freeze({
  pip: { name: "Pip", is: "a firefly who keeps your lanterns lit", world: null, fill: "#ffd45e", shade: "#eeb02a" },
  boxy: { name: "Boxy", is: "an object, fresh from its class", world: "oop", fill: "#8fc6ff", shade: "#5fa3ec" },
  kit: { name: "Kit", is: "a toolbox that builds projects", world: "python", fill: "#ffb96e", shade: "#ea9340" },
  dot: { name: "Dot", is: "a data point looking for its line", world: "ml", fill: "#bcabff", shade: "#917bee" },
  tok: { name: "Tok", is: "one token in a long sentence", world: "llm", fill: "#7fe2c4", shade: "#45bf9c" },
  fetch: { name: "Fetch", is: "a retriever who brings back the right page", world: "rag", fill: "#f4bb8d", shade: "#d58f58" },
  relay: { name: "Relay", is: "an agent with a toolbelt", world: "ai", fill: "#cfd8ea", shade: "#9aa8c6" },
  hop: { name: "Hop", is: "a packet crossing the network", world: "system", fill: "#a9e584", shade: "#74c04a" },
  req: { name: "Req", is: "a request on its way to a server", world: "backend", fill: "#ffe7c2", shade: "#f0b98a" },
  tick: { name: "Tick", is: "an order ticket moving down the pipeline", world: "dataeng", fill: "#fff3d2", shade: "#e3cf96" },
});

export const MOODS = Object.freeze(["idle", "happy", "think", "oops", "sleep"]);

/** The local character of a roadmap id; Pip when the roadmap has none. */
export const localOf = (world) => Object.keys(CAST).find((k) => CAST[k].world === world) ?? "pip";

/* ---------- faces: two eyes, optional brows, a small mouth. One state machine: `mood`. ---------- */
function face(mood, cx, cy, { s = 1, eye = INK, gap = 11, mouth = true } = {}) {
  const g = gap;
  const open = (dx, px = 0, py = 0, ry = 5) =>
    `<g transform="translate(${dx} 0)"><ellipse rx="4" ry="${ry}" fill="${eye}"/><circle cx="${-1.2 + px}" cy="${-1.7 + py}" r="1.5" fill="#fff"/></g>`;
  const arc = (dx, d) => `<path d="M${dx - 4.5} ${d > 0 ? -1 : 1} q4.5 ${d * 5.5} 9 0" fill="none" stroke="${eye}" stroke-width="2.6" stroke-linecap="round"/>`;
  const line = (d) => `<path d="${d}" fill="none" stroke="${eye}" stroke-width="2.4" stroke-linecap="round"/>`;
  let eyes, brows = "", lips = "";
  if (mood === "happy") {
    eyes = arc(-g, -1) + arc(g, -1);
    lips = `<path d="M-7 8 q7 9 14 0 z" fill="${eye}" stroke="${eye}" stroke-width="2" stroke-linejoin="round"/>`;
  } else if (mood === "think") {
    eyes = open(-g, 1.2, -0.6) + open(g, 1.2, -0.6);
    brows = line(`M${g - 5} -10 l9 -3`);
    lips = line("M-1 11 q4 -2.5 7 0");
  } else if (mood === "oops") {
    eyes = open(-g, 0, 0, 5.6) + open(g, 0, 0, 5.6);
    brows = line(`M${-g - 5} -9 l8 -3`) + line(`M${g + 5} -9 l-8 -3`);
    lips = `<ellipse cy="11.5" rx="3" ry="3.4" fill="${eye}"/>`;
  } else if (mood === "sleep") {
    eyes = arc(-g, 1) + arc(g, 1);
    lips = line("M-3 10.5 h6");
  } else {
    eyes = open(-g) + open(g);
    lips = line("M-6 9 q6 5 12 0");
  }
  return `<g transform="translate(${cx} ${cy}) scale(${s})"><g class="krc-eyes">${eyes}</g>${brows}${mouth ? lips : ""}</g>`;
}

const cheeks = (cx, cy, dx = 18) => `<g fill="${BLUSH}" opacity="0.4"><circle cx="${cx - dx}" cy="${cy}" r="3.8"/><circle cx="${cx + dx}" cy="${cy}" r="3.8"/></g>`;
const feet = (x1, x2, y = 101) => `<g fill="${INK}"><ellipse cx="${x1}" cy="${y}" rx="6" ry="3.6"/><ellipse cx="${x2}" cy="${y}" rx="6" ry="3.6"/></g>`;

/* ---------- bodies ---------- */
const BODIES = {
  pip: (m, c) =>
    `<g class="krc-wing" fill="#d7ebff" opacity="0.85"><ellipse cx="33" cy="46" rx="11" ry="20" transform="rotate(-32 33 46)"/><ellipse cx="87" cy="46" rx="11" ry="20" transform="rotate(32 87 46)"/></g>` +
    `<g fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"><path d="M50 38 q-5 -13 -13 -14"/><path d="M70 38 q5 -13 13 -14"/></g><circle cx="36" cy="23" r="3.4" fill="${INK}"/><circle cx="84" cy="23" r="3.4" fill="${INK}"/>` +
        `<ellipse cx="60" cy="66" rx="27" ry="31" fill="${c.fill}"/><path class="krc-ember" d="M35.500 78 a27 31 0 0 0 49 0 q-24.500 9 -49 0z" fill="${m === "sleep" ? c.shade : "#fff6c4"}"/>` +
    feet(49, 71, 99) + cheeks(60, 66) + face(m, 60, 58),

  boxy: (m, c) =>
    feet(46, 74) +
    `<path d="M32 46 L44 31 H96 L88 46z" fill="#c2e0ff"/><path d="M88 46 L96 31 V83 L88 98z" fill="${c.shade}"/>` +
    `<rect x="30" y="44" width="60" height="56" rx="9" fill="${c.fill}"/>` +
    cheeks(60, 80, 19) + face(m, 60, 70),

  kit: (m, c) =>
    feet(46, 74) +
    `<path d="M45 48 v-9 a7 7 0 0 1 7 -7 h16 a7 7 0 0 1 7 7 v9" fill="none" stroke="${c.shade}" stroke-width="6" stroke-linecap="round"/>` +
    `<rect x="26" y="44" width="68" height="56" rx="13" fill="${c.fill}"/><path d="M26 57 a13 13 0 0 1 13 -13 h42 a13 13 0 0 1 13 13 v3 h-68z" fill="${c.shade}"/><rect x="54" y="54" width="12" height="11" rx="3" fill="${INK}"/>` +
    cheeks(60, 86, 20) + face(m, 60, 77),

  dot: (m, c) =>
    `<path d="M12 96 L108 34" stroke="${c.shade}" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9" opacity="0.8"/>` +
    `<g fill="${c.shade}" opacity="0.75"><circle cx="20" cy="52" r="4"/><circle cx="101" cy="72" r="4"/><circle cx="92" cy="22" r="3.2"/></g>` +
    feet(49, 71, 97) + `<circle cx="60" cy="66" r="31" fill="${c.fill}"/>` + cheeks(60, 73) + face(m, 60, 63),

  tok: (m, c) =>
    `<path d="M38 82 L30 103 L58 86z" fill="${c.fill}"/><rect x="24" y="30" width="72" height="58" rx="20" fill="${c.fill}"/>` +
    `<g fill="${c.shade}"><rect x="38" y="38" width="9" height="4" rx="2"/><rect x="51" y="38" width="18" height="4" rx="2"/><rect x="73" y="38" width="9" height="4" rx="2"/></g>` +
    cheeks(60, 70, 20) + face(m, 60, 61),

  fetch: (m, c) =>
    feet(48, 72, 98) +
    `<g fill="${c.shade}"><ellipse cx="30" cy="56" rx="10" ry="19" transform="rotate(14 30 56)"/><ellipse cx="90" cy="56" rx="10" ry="19" transform="rotate(-14 90 56)"/></g>` +
    `<ellipse cx="60" cy="66" rx="30" ry="29" fill="${c.fill}"/><ellipse cx="60" cy="77" rx="15" ry="11" fill="#ffe9d6"/>` +
    face(m, 60, 57, { mouth: false }) + `<ellipse cx="60" cy="71" rx="4.6" ry="3.4" fill="${INK}"/>` +
    (m === "happy"
      ? `<path d="M53 77 q7 9 14 0z" fill="${INK}"/><ellipse cx="60" cy="82" rx="3.4" ry="2.6" fill="${BLUSH}"/>`
      : `<path d="M53 78 q3.500 4 7 0 q3.500 4 7 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`) +
    `<g transform="rotate(12 94 86)"><rect x="84" y="76" width="20" height="24" rx="3" fill="#fff" stroke="${c.shade}" stroke-width="1.6"/><path d="M88 83 h12 M88 88 h12 M88 93 h7" stroke="${c.shade}" stroke-width="1.8" stroke-linecap="round"/></g>`,

  relay: (m, c) => {
    const eye = m === "sleep" ? "#7c8cae" : "#7ff6ff";
    return (
      feet(48, 72) +
      `<path d="M60 40 V27" stroke="${c.shade}" stroke-width="4" stroke-linecap="round"/><circle class="krc-glow" cx="60" cy="24" r="6" fill="#ff78b9"/>` +
      `<g fill="${c.shade}"><circle cx="29" cy="68" r="6"/><circle cx="91" cy="68" r="6"/></g>` +
      `<rect x="31" y="38" width="58" height="62" rx="18" fill="${c.fill}"/><rect x="31" y="84" width="58" height="7" fill="${c.shade}"/><rect x="54" y="82" width="12" height="11" rx="3" fill="${INK}"/>` +
      `<rect x="38" y="48" width="44" height="27" rx="13.500" fill="${INK}"/>` +
      face(m, 60, 60, { s: 0.78, eye, gap: 11, mouth: m === "happy" || m === "oops" })
    );
  },

  hop: (m, c) =>
    `<g stroke="${c.shade}" stroke-width="3.4" stroke-linecap="round"><path d="M4 56 h13"/><path d="M8 68 h9"/><path d="M4 80 h13"/></g>` +
    feet(50, 76, 96) +
    `<rect x="22" y="44" width="76" height="48" rx="24" fill="${c.fill}"/><path d="M46 44 h-0 a24 24 0 0 0 -24 24 a24 24 0 0 0 24 24z" fill="${c.shade}"/>` +
    `<g fill="${INK}" opacity="0.55"><rect x="29" y="60" width="11" height="3.6" rx="1.8"/><rect x="29" y="67" width="11" height="3.6" rx="1.8"/><rect x="29" y="74" width="7" height="3.6" rx="1.8"/></g>` +
    cheeks(70, 76, 17) + face(m, 70, 66, { gap: 10 }),

  req: (m, c) =>
    feet(46, 74, 99) +
    `<rect x="22" y="40" width="76" height="56" rx="9" fill="${c.fill}"/><path d="M22 49 a9 9 0 0 1 9 -9 h58 a9 9 0 0 1 9 9 L60 68z" fill="${c.shade}"/>` +
    `<rect x="80" y="45" width="11" height="13" rx="2" fill="#e0633a"/>` +
    cheeks(60, 85, 21) + face(m, 60, 78, { s: 0.92 }),

  tick: (m, c) =>
    `<path d="M32 36 a8 8 0 0 1 8 -8 h40 a8 8 0 0 1 8 8 v66 l-7 -6 l-7 6 l-7 -6 l-7 6 l-7 -6 l-7 6 l-7 -6 l-7 6z" fill="${c.fill}"/>` +
    `<path d="M32 36 a8 8 0 0 1 8 -8 h40 a8 8 0 0 1 8 8 v8 h-56z" fill="#2fb5a4"/><circle cx="60" cy="36" r="3" fill="#fff"/>` +
    `<path d="M41 82 h38 M41 89 h24" stroke="${c.shade}" stroke-width="3" stroke-linecap="round"/>` +
    cheeks(60, 70, 19) + face(m, 60, 61),
};

/** At about 28px and below only the silhouette and the eyes survive, so that is all we draw. */
const MINI = {
  pip: (c) => `<circle cx="60" cy="64" r="40" fill="${c.fill}"/>`,
  boxy: (c) => `<rect x="20" y="24" width="80" height="80" rx="16" fill="${c.fill}"/>`,
  kit: (c) => `<rect x="18" y="30" width="84" height="72" rx="18" fill="${c.fill}"/><rect x="18" y="30" width="84" height="20" rx="10" fill="${c.shade}"/>`,
  dot: (c) => `<circle cx="60" cy="64" r="42" fill="${c.fill}"/>`,
  tok: (c) => `<path d="M30 92 L20 116 L58 98z" fill="${c.fill}"/><rect x="14" y="20" width="92" height="78" rx="28" fill="${c.fill}"/>`,
  fetch: (c) => `<ellipse cx="22" cy="54" rx="13" ry="24" fill="${c.shade}"/><ellipse cx="98" cy="54" rx="13" ry="24" fill="${c.shade}"/><circle cx="60" cy="64" r="40" fill="${c.fill}"/>`,
  relay: (c) => `<rect x="18" y="22" width="84" height="84" rx="26" fill="${c.fill}"/>`,
  hop: (c) => `<rect x="6" y="30" width="108" height="68" rx="34" fill="${c.fill}"/>`,
  req: (c) => `<rect x="10" y="26" width="100" height="76" rx="12" fill="${c.fill}"/><path d="M10 34 a8 8 0 0 1 8 -8 h84 a8 8 0 0 1 8 8 L60 66z" fill="${c.shade}"/>`,
  tick: (c) => `<rect x="24" y="14" width="72" height="96" rx="10" fill="${c.fill}"/><rect x="24" y="14" width="72" height="22" rx="10" fill="#2fb5a4"/>`,
};
const MINI_EYES = { req: 82, tick: 70, kit: 74 };

/** The drawing alone, in a 120 x 120 box. `mini` drops everything that does not survive at small sizes. */
export function characterInner(name, { mood = "idle", mini = false } = {}) {
  const id = CAST[name] ? name : "pip";
  const c = CAST[id];
  if (mini) {
    const y = MINI_EYES[id] ?? 62;
    const dark = id === "relay";
    return `${MINI[id](c)}${dark ? `<rect x="28" y="40" width="64" height="40" rx="20" fill="${INK}"/>` : ""}<g class="krc-eyes" fill="${dark ? "#7ff6ff" : INK}"><ellipse cx="44" cy="${dark ? 60 : y}" rx="7" ry="9"/><ellipse cx="76" cy="${dark ? 60 : y}" rx="7" ry="9"/></g>`;
  }
  const m = MOODS.includes(mood) ? mood : "idle";
  return `<ellipse class="krc-shadow" cx="60" cy="108" rx="26" ry="5" fill="${INK}" opacity="0.14"/><g class="krc-body">${BODIES[id](m, c)}</g>`;
}

/** A complete, self-contained <svg>. Decorative unless `title` is given. */
export function characterSvg(name, { mood = "idle", size = 64, mini = false, title = "" } = {}) {
  const a11y = title ? `role="img" aria-label="${String(title).replace(/"/g, "&quot;")}"` : 'aria-hidden="true" focusable="false"';
  return `<svg class="krc krc-${mood}" width="${size}" height="${size}" viewBox="0 0 120 120" ${a11y}>${characterInner(name, { mood, mini })}</svg>`;
}

/** A lantern. `level`: 0 unlit, 0.5 dim (a review is due), 1 lit. */
export function lanternSvg(level = 1, size = 24) {
  const lit = level >= 1, dim = level > 0 && level < 1;
  const flame = lit ? "#ffb21e" : dim ? "#c99a4a" : "none";
  const glass = lit ? "#ffe9a3" : dim ? "#efe2c2" : "var(--panel-3, #e8e4da)";
  return `<svg class="krl" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${lit ? '<circle class="krc-glow" cx="12" cy="14" r="11" fill="#ffc94a" opacity="0.35"/>' : ""}<path d="M9 5.500 a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="7.500" y="5.500" width="9" height="2.600" rx="1.200" fill="currentColor"/><rect x="6.500" y="8" width="11" height="11" rx="3.200" fill="${glass}" stroke="currentColor" stroke-width="1.500"/><path d="M12 10.600 c2.200 2.300 2.600 3.500 2.600 4.400 a2.600 2.600 0 0 1 -5.200 0 c0 -.9 .4 -2.100 2.600 -4.400z" fill="${flame}"/><rect x="8" y="19" width="8" height="2.400" rx="1.200" fill="currentColor"/></svg>`;
}

/* Idle is three things: a blink, a 2px breathe, and (for Pip) a slow ember. Nothing loops under reduced motion. */
export const CHARACTER_CSS = `
.krc { display: block; flex: none; overflow: visible; }
.krc .krc-eyes { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: no-preference) {
  .krc .krc-eyes { animation: krc-blink 5.2s infinite; }
  .krc .krc-body { animation: krc-breathe 3.6s ease-in-out infinite; }
  .krc .krc-glow, .krl .krc-glow { animation: krc-glow 2.8s ease-in-out infinite; }
  .krc .krc-ember { animation: krc-ember 2.8s ease-in-out infinite; }
  .krc.krc-happy .krc-body { animation: krc-hop 0.7s cubic-bezier(0.3, 1.5, 0.5, 1) 2; }
  .krc.krc-sleep .krc-eyes, .krc.krc-happy .krc-eyes { animation: none; }
}
@keyframes krc-blink { 0%, 46%, 50%, 100% { transform: scaleY(1); } 48% { transform: scaleY(0.1); } }
@keyframes krc-breathe { 50% { transform: translateY(-2px); } }
@keyframes krc-glow { 50% { opacity: 0.16; } }
@keyframes krc-ember { 50% { opacity: 0.55; } }
@keyframes krc-hop { 40% { transform: translateY(-9px); } }
`;
