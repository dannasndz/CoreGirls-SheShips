import { starPath } from "@/components/ds";
import type { ErrorKind } from "@/lib/errors";

type Star = [x: number, y: number, r: number];
interface Drawing { lines: string; stars: Star[]; dashed?: string; missing?: Star; pink?: Star }

// Cada dibujo es una constelación de 240 x 130.
const BROKEN: Drawing = {
  lines: "M18 84L56 48L98 66M142 66L184 48L222 84", dashed: "M98 66H142",
  stars: [[18, 84, 9], [56, 48, 12], [98, 66, 15], [142, 66, 15], [184, 48, 12], [222, 84, 9]], pink: [120, 34, 9],
};
const LOCK: Drawing = {
  lines: "M82 62H158V118H82ZM100 62V34C100 6 140 6 140 34V62",
  stars: [[82, 62, 10], [158, 62, 10], [82, 118, 10], [158, 118, 10], [100, 34, 8], [140, 34, 8]], pink: [120, 90, 15],
};
const HOURGLASS: Drawing = {
  lines: "M86 18H154L120 65L154 112H86L120 65Z",
  stars: [[86, 18, 11], [154, 18, 11], [120, 65, 9], [86, 112, 11], [154, 112, 11]], pink: [120, 97, 10],
};
const MISSING: Drawing = {
  lines: "M24 92L72 44M168 44L216 92", dashed: "M72 44L120 74L168 44",
  stars: [[24, 92, 10], [72, 44, 13], [168, 44, 13], [216, 92, 10]], missing: [120, 74, 18], pink: [138, 116, 9],
};
const FULL: Drawing = {
  lines: "M120 14L162 34L170 78L141 112H99L70 78L78 34Z",
  stars: [[120, 14, 11], [162, 34, 11], [170, 78, 11], [141, 112, 11], [99, 112, 11], [70, 78, 11], [78, 34, 11]], pink: [214, 64, 11],
};
const TANGLED: Drawing = {
  lines: "M20 66H70L94 24L126 108L150 66H176", dashed: "M176 66H220",
  stars: [[20, 66, 9], [70, 66, 10], [94, 24, 13], [126, 108, 13], [150, 66, 10]], missing: [220, 66, 11], pink: [198, 108, 11],
};
const DRAWINGS: Record<ErrorKind, Drawing> = {
  offline: BROKEN, upload: BROKEN, forbidden: LOCK, session: HOURGLASS, closed: HOURGLASS, gone: MISSING,
  full: FULL, server: TANGLED, conflict: TANGLED, invalid: TANGLED,
};

export function ErrorArt({ kind, className }: { kind: ErrorKind; className?: string }) {
  const { lines, stars, dashed, missing, pink } = DRAWINGS[kind];
  return (
    <svg viewBox="0 0 240 130" fill="none" aria-hidden className={className}>
      <path d={lines} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-light-pink" />
      {dashed && <path d={dashed} strokeWidth={2} strokeDasharray="3 7" strokeLinecap="round" className="stroke-girly-purple" />}
      {missing && <path d={starPath(...missing)} strokeWidth={1.5} strokeDasharray="3 3" className="fill-dark-purple stroke-girly-purple" />}
      {stars.map(([x, y, r]) => <path key={`${x}-${y}`} d={starPath(x, y, r)} className="star-twinkle fill-cream" style={{ animationDelay: `${((x + y) % 9) * 0.35}s` }} />)}
      {pink && <path d={starPath(...pink)} className="fill-hot-pink" />}
    </svg>
  );
}
