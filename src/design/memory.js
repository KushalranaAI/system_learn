/* =========================================================================
   Lantern design system - memory: spaced recall, stored in this browser.

   The evidence this follows (design-system/DESIGN.md, "Memory"):
   - Recalling beats re-reading, and spacing the recalls beats massing them. How the gaps grow hardly
     matters (expanding vs equal: no reliable difference), so the schedule is the simplest one that
     spaces: a five-step ladder of 1, 3, 7, 21 and 60 days.
   - A correct recall moves a lantern up one step. A miss moves it down one, or to the first step
     when you were sure and wrong (confident errors are the ones worth correcting first).
   - Nothing is ever lost and there is no streak: a lantern that is due is "dim", not broken.

   One key, shared by every roadmap on the same origin, so a review session mixes courses.
   Pure functions take `now` so they can be tested; only read()/write() touch localStorage.
   ========================================================================= */

export const LADDER_DAYS = Object.freeze([1, 3, 7, 21, 60]);
export const SESSION_CAP = 6;
const DAY = 86_400_000;
const KEY = "kr:lantern:v1";
export const LANTERN_EVENT = "kr:lantern";

/** { [id]: { id, w, t, h, c, q, box, due, n, last } } - w world, t title, h href, c key points, q [question, answer][] */
export function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

function write(all) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* private mode or a full disk: the session still works, it just is not remembered */
  }
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(LANTERN_EVENT));
}

const clip = (s, n) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
};

/** The next state of one lantern after a recall attempt. */
export function step(item, ok, sure, now) {
  const box = ok ? Math.min((item.box ?? -1) + 1, LADDER_DAYS.length - 1) : sure ? 0 : Math.max((item.box ?? 0) - 1, 0);
  return { ...item, box, due: now + LADDER_DAYS[box] * DAY, n: (item.n ?? 0) + 1, last: now };
}

/** Lanterns whose review is due, the longest-overdue first, at most `cap`. `world` limits it to one roadmap. */
export function dueOf(all, now, { world = null, cap = SESSION_CAP } = {}) {
  return Object.values(all)
    .filter((i) => i.due <= now && (!world || i.w === world))
    .sort((a, b) => a.due - b.due)
    .slice(0, cap);
}

/** 1 lit, 0.5 dim (due), 0 not lit yet. */
export const levelOf = (item, now) => (!item ? 0 : item.due <= now ? 0.5 : 1);

/** "tomorrow", "in 3 days", "in 3 weeks": when a lantern next dims. */
export function whenText(due, now) {
  const days = Math.max(1, Math.round((due - now) / DAY));
  if (days === 1) return "tomorrow";
  if (days < 14) return `in ${days} days`;
  if (days < 56) return `in ${Math.round(days / 7)} weeks`;
  return `in ${Math.round(days / 30)} months`;
}

export function summary(all, now, world = null) {
  const items = Object.values(all).filter((i) => !world || i.w === world);
  const due = items.filter((i) => i.due <= now).length;
  const next = items.filter((i) => i.due > now).reduce((m, i) => Math.min(m, i.due), Infinity);
  return { lit: items.length - due, due, total: items.length, next: Number.isFinite(next) ? next : null };
}

/* ---------- the three writes ---------- */

/** First recall of a lesson (at its end). Lights the lantern; `ok` false schedules it for tomorrow all the same. */
export function light(id, meta, ok, sure, now = Date.now()) {
  const all = read();
  const prev = all[id] ?? {};
  all[id] = step(
    {
      ...prev,
      id,
      w: meta.world ?? prev.w ?? "",
      t: clip(meta.title ?? prev.t, 120),
      h: meta.href ?? prev.h ?? "",
      c: (meta.cues ?? prev.c ?? []).slice(0, 6).map((c) => clip(c, 160)),
      q: (meta.qa ?? prev.q ?? []).slice(0, 3).map(([q, a]) => [clip(q, 240), clip(a, 360)]),
    },
    ok,
    sure,
    now,
  );
  write(all);
  return all[id];
}

/** A later review. */
export function grade(id, ok, sure, now = Date.now()) {
  const all = read();
  if (!all[id]) return null;
  all[id] = step(all[id], ok, sure, now);
  write(all);
  return all[id];
}

export function forget(id) {
  const all = read();
  delete all[id];
  write(all);
}
