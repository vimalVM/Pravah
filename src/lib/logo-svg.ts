import { LOGO_DATA, LOGO_SHADOW_OFFSET, type Ring } from './logo-data';

function ringToPath(ring: Ring): string {
  if (ring.length === 0) return '';
  // Flip Y so Three.js (Y-up) matches SVG (Y-down).
  const commands = ring.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${-y}`);
  return `${commands.join(' ')} Z`;
}

/** Combined SVG path `d` for all three parts (outer rings + holes, evenodd fill). */
export function getLogoPathD(): string {
  const segments: string[] = [];
  for (const [outer, holes] of LOGO_DATA) {
    segments.push(ringToPath(outer));
    for (const hole of holes) {
      segments.push(ringToPath(hole));
    }
  }
  return segments.join(' ');
}

/** Shadow transform matching the 3D logo's (13, -4) offset in Y-down SVG coords. */
export const LOGO_SHADOW_TRANSFORM = `translate(${LOGO_SHADOW_OFFSET.x} ${-LOGO_SHADOW_OFFSET.y})`;

/** Tight bounding viewBox including the shadow offset plus small padding. */
export const LOGO_VIEWBOX = '-308 -120 618 266';
