import type { ReactNode } from "react";
import { characterInner } from "../design/world.js";

const drawn = new Map<string, { __html: string }>();

/**
 * A character travelling inside another SVG: a request on a wire, a token in a diagram.
 * Pass the `<animateMotion>` (or nothing, and position the group yourself) as children.
 */
export function Packet({ who, bad = false, size = 20, children }: { who: string; bad?: boolean; size?: number; children?: ReactNode }) {
  let html = drawn.get(who);
  if (!html) drawn.set(who, (html = { __html: characterInner(who, { mini: true }) }));
  return (
    <g className={`kr-packet${bad ? " bad" : ""}`}>
      <svg x={-size / 2} y={-size / 2} width={size} height={size} viewBox="0 0 120 120" dangerouslySetInnerHTML={html} />
      {children}
    </g>
  );
}
