import type { BlueprintButton } from "./types";

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Where a button sits on its picture, in picture pixels. */
export function buttonBox(b: BlueprintButton): Box | undefined {
  if (b.x > -1 && b.y > -1 && b.width > 0) {
    // Rectangles are anchored top left, circles at their centre (width = radius).
    return b.height > 0
      ? { x: b.x, y: b.y, width: b.width, height: b.height }
      : {
          x: b.x - b.width,
          y: b.y - b.width,
          width: b.width * 2,
          height: b.width * 2,
        };
  }
  if (!b.d) return undefined;
  // Free paths are measured once they are on screen.
  const ns = "http://www.w3.org/2000/svg";
  const probe = document.createElementNS(ns, "svg");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", b.d);
  probe.appendChild(path);
  probe.style.cssText = "position:absolute;width:0;height:0";
  document.body.appendChild(probe);
  const box = path.getBBox();
  probe.remove();
  return { x: box.x, y: box.y, width: box.width, height: box.height };
}

// Buttons can share a spot (a wheel you also press): set those side by side.
export function spread(
  points: ([number, number] | undefined)[],
  distance: number
): ([number, number] | undefined)[] {
  const placed: [number, number][] = [];
  return points.map((point) => {
    if (!point) return undefined;
    let [x, y] = point;
    const clashes = () =>
      placed.some(([px, py]) => Math.hypot(px - x, py - y) < distance * 0.95);
    for (let step = 1; step < 12 && clashes(); step++) {
      x = point[0] + (step % 2 ? 1 : -1) * Math.ceil(step / 2) * distance;
      if (step > 5) y = point[1] + distance;
    }
    placed.push([x, y]);
    return [x, y];
  });
}
