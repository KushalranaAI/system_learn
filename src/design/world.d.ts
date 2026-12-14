/* Types for world.js, characters.js and memory.js (the Lantern design system). Byte-identical in every app. */
import "react";
import type { RoadmapId } from "./roadmaps";

export type CharacterName = "pip" | "boxy" | "kit" | "dot" | "tok" | "fetch" | "relay" | "hop" | "req" | "tick";
export type Mood = "idle" | "happy" | "think" | "oops" | "sleep";

/** One stop on a <kr-world> trail. `done`/`total` count the lessons inside it. */
export interface Place {
  id: string | number;
  title: string;
  href: string;
  done?: number;
  total?: number;
  /** The number on the stop's badge when it is not its position (a course that counts from 0). */
  num?: number | string;
  /** A short second line under the title, e.g. "12 lessons". */
  sub?: string;
}

export declare const CAST: Readonly<Record<CharacterName, { name: string; is: string; world: RoadmapId | null; fill: string; shade: string }>>;
export declare function characterSvg(name: string, opts?: { mood?: Mood; size?: number; mini?: boolean; title?: string }): string;
/** The drawing alone, in a 120 x 120 box, to nest inside another <svg>. */
export declare function characterInner(name: string, opts?: { mood?: Mood; mini?: boolean }): string;
export declare function lanternSvg(level?: number, size?: number): string;
export declare function localOf(world: string | null | undefined): CharacterName;
export declare function cuesFromMarkdown(md: string): { cues: string[]; qa: [string, string][] };
export declare function cuesFromElement(el: Element | null | undefined): { cues: string[]; qa: [string, string][] };
export declare const REVIEW_OPEN_EVENT: "kr:review-open";

export interface Lantern { id: string; w: string; t: string; h: string; c: string[]; q: [string, string][]; box: number; due: number; n: number; last: number }
export declare const memory: {
  LADDER_DAYS: readonly number[];
  SESSION_CAP: number;
  LANTERN_EVENT: "kr:lantern";
  read(): Record<string, Lantern>;
  dueOf(all: Record<string, Lantern>, now: number, opts?: { world?: string | null; cap?: number }): Lantern[];
  summary(all: Record<string, Lantern>, now: number, world?: string | null): { lit: number; due: number; total: number; next: number | null };
  levelOf(item: Lantern | undefined, now: number): 0 | 0.5 | 1;
  whenText(due: number, now: number): string;
  light(id: string, meta: { world?: string; title?: string; href?: string; cues?: string[]; qa?: [string, string][] }, ok: boolean, sure: boolean, now?: number): Lantern;
  grade(id: string, ok: boolean, sure: boolean, now?: number): Lantern | null;
  forget(id: string): void;
};

type KrBase = React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { class?: string };

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      /** The course as a trail of places. Set `places` through a ref (`el.places = [...]`) or as a JSON string. */
      "kr-world": KrBase & { current?: RoadmapId; here?: string; places?: string; "resume-href"?: string; "resume-label"?: string };
      /** A character saying one thing about what is on screen. Children replace `say`. */
      "kr-guide": KrBase & { name?: CharacterName; mood?: Mood; say?: string; size?: number | string; side?: "left" | "right"; tone?: "good" | "bad" | "glow"; label?: string };
      /** End of a lesson: explain it back, then self-grade. `cues` and `qa` are JSON strings. */
      "kr-recall": KrBase & { world?: RoadmapId; "lesson-id"?: string; href?: string; source?: string; cues?: string; qa?: string };
      /** The review lantern for the top bar. With `href` it only links to the app's own review page and shows `due`. */
      "kr-lantern": KrBase & { world?: RoadmapId; due?: number | string; href?: string; label?: "none" };
      "kr-character": KrBase & { name?: CharacterName; mood?: Mood; size?: number | string };
      /** Marks a section that needs a wide screen. Below `min` px (default 900) it opens a dialog saying so. */
      "kr-desktop-only": KrBase & { what?: string; min?: number | string; "back-href"?: string; "back-label"?: string };
    }
  }
}
