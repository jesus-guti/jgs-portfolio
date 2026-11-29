import { useId, type JSX } from "react";

import type { InspectionStep } from "./data";

type PartKind = InspectionStep["part"];

type IndustrialPartProperties = {
  readonly kind: PartKind;
  /** A gas pore on the flange face, for the overlays preview (see `flangePore`). */
  readonly pore?: boolean;
};

/** Where the pore sits on the 400×300 frame, so its detection box can frame it. */
export const flangePore = { cx: 266, cy: 152, r: 3.4 } as const;

type Ids = {
  readonly face: string;
  readonly boss: string;
  readonly plate: string;
  readonly sheenBand: string;
  readonly bevel: string;
  readonly bevelV: string;
  readonly bevelIn: string;
  readonly bore: string;
  readonly bench: string;
  readonly shadow: string;
  readonly soft: string;
  readonly sheen: string;
  readonly grain: string;
  readonly brush: string;
  readonly clip: string;
  readonly grainFade: string;
  readonly grainMask: string;
};

const CX = 200;
const CY = 150;

function polar(radius: number, degrees: number): [number, number] {
  const radians = (degrees * Math.PI) / 180;
  return [CX + radius * Math.cos(radians), CY + radius * Math.sin(radians)];
}

/** A pie slice from the centre: where turned metal throws its highlight. */
function wedge(radius: number, degrees: number, half: number): string {
  const [x1, y1] = polar(radius, degrees - half);
  const [x2, y2] = polar(radius, degrees + half);
  return `M${CX} ${CY} L${x1.toFixed(1)} ${y1.toFixed(1)} A${radius} ${radius} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
}

function range(from: number, to: number, step: number): number[] {
  const values: number[] = [];
  for (let value = from; value <= to; value += step) values.push(Number(value.toFixed(2)));
  return values;
}

function hexagon(cx: number, cy: number, radius: number): string {
  return range(0, 5, 1)
    .map((index) => {
      const radians = ((30 + 60 * index) * Math.PI) / 180;
      return `${(cx + radius * Math.cos(radians)).toFixed(1)},${(cy + radius * Math.sin(radians)).toFixed(1)}`;
    })
    .join(" ");
}

/** Lathe marks: fine concentric rings, alternately catching and losing the light. */
function TurnMarks({ from, to, step }: { readonly from: number; readonly to: number; readonly step: number }): JSX.Element {
  return (
    <g fill="none">
      {range(from, to, step).map((radius, index) => (
        <circle
          className={index % 2 === 0 ? "rv-p-turn-light" : "rv-p-turn-dark"}
          cx={CX}
          cy={CY}
          key={radius}
          r={radius}
        />
      ))}
    </g>
  );
}

/** Anisotropic sheen of turned steel: bright slices towards the light, dull ones across it. */
function Sheen({ ids, radius }: { readonly ids: Ids; readonly radius: number }): JSX.Element {
  return (
    <g filter={`url(#${ids.sheen})`}>
      <path className="rv-p-sheen-hi" d={wedge(radius + 6, -132, 13)} />
      <path className="rv-p-sheen-lo" d={wedge(radius + 6, 48, 10)} />
      <path className="rv-p-sheen-dim" d={wedge(radius + 6, -42, 16)} />
      <path className="rv-p-sheen-dim" d={wedge(radius + 6, 138, 16)} />
    </g>
  );
}

/** A through hole: dark bore, chamfer lit on the far wall. */
function Hole({ ids, cx, cy, r }: { readonly ids: Ids; readonly cx: number; readonly cy: number; readonly r: number }): JSX.Element {
  return (
    <g>
      <circle cx={cx} cy={cy} fill={`url(#${ids.bore})`} r={r} />
      <circle cx={cx} cy={cy} fill="none" r={r - 0.9} stroke={`url(#${ids.bevelIn})`} strokeWidth="1.8" />
    </g>
  );
}

/** A hex head on its washer, as on a bolted cover. */
function Bolt({ ids, cx, cy }: { readonly ids: Ids; readonly cx: number; readonly cy: number }): JSX.Element {
  return (
    <g>
      <circle className="rv-p-cast" cx={cx + 2.2} cy={cy + 3} r="10.5" filter={`url(#${ids.soft})`} />
      <circle cx={cx} cy={cy} fill={`url(#${ids.face})`} r="10.5" />
      <circle cx={cx} cy={cy} fill="none" r="10" stroke={`url(#${ids.bevel})`} strokeWidth="1.2" />
      <polygon fill={`url(#${ids.boss})`} points={hexagon(cx, cy, 7.4)} />
      <polygon fill="none" points={hexagon(cx, cy, 7.4)} stroke={`url(#${ids.bevel})`} strokeWidth="1.1" />
      <circle className="rv-p-glint" cx={cx - 2.4} cy={cy - 2.6} r="1.3" />
    </g>
  );
}

/** A pore with volume: a dark crater, its far rim lit, a faint dent around it. */
function Pore({ ids }: { readonly ids: Ids }): JSX.Element {
  const { cx, cy, r } = flangePore;
  return (
    <g>
      <circle className="rv-p-dent" cx={cx} cy={cy} filter={`url(#${ids.soft})`} r={r + 2.6} />
      <circle cx={cx} cy={cy} fill={`url(#${ids.bore})`} r={r} />
      <circle cx={cx} cy={cy} fill="none" r={r - 0.5} stroke={`url(#${ids.bevelIn})`} strokeWidth="1.2" />
    </g>
  );
}

function Flange({ ids, pore = false }: { readonly ids: Ids; readonly pore?: boolean }): JSX.Element {
  const radius = 92;
  const bolts = [-135, -45, 45, 135].map((degrees) => polar(68, degrees));
  return (
    <g>
      <circle className="rv-p-cast" cx={CX + 9} cy={CY + 12} filter={`url(#${ids.shadow})`} r={radius + 2} />
      <circle cx={CX} cy={CY} fill={`url(#${ids.face})`} r={radius} />
      <clipPath id={ids.clip}>
        <circle cx={CX} cy={CY} r={radius} />
      </clipPath>
      <g clipPath={`url(#${ids.clip})`}>
        <TurnMarks from={46} step={2.2} to={90} />
        <Sheen ids={ids} radius={radius} />
      </g>
      <circle cx={CX} cy={CY} fill="none" r={radius - 1.2} stroke={`url(#${ids.bevel})`} strokeWidth="2.4" />
      <circle className="rv-p-edge" cx={CX} cy={CY} r={radius} />
      {bolts.map(([cx, cy]) => (
        <Hole cx={cx} cy={cy} ids={ids} key={`${cx}-${cy}`} r={9} />
      ))}
      {pore ? <Pore ids={ids} /> : null}
      {/* Raised hub */}
      <circle className="rv-p-cast" cx={CX + 3} cy={CY + 4.5} filter={`url(#${ids.soft})`} r="45" />
      <circle cx={CX} cy={CY} fill={`url(#${ids.boss})`} r="44" />
      <TurnMarks from={24} step={1.8} to={42} />
      <path className="rv-p-sheen-hi" d={wedge(44, -132, 11)} filter={`url(#${ids.sheen})`} opacity="0.6" />
      <circle cx={CX} cy={CY} fill="none" r="43" stroke={`url(#${ids.bevel})`} strokeWidth="2" />
      <circle className="rv-p-edge" cx={CX} cy={CY} r="44" />
      <Hole cx={CX} cy={CY} ids={ids} r={22} />
      <path
        className="rv-p-wall"
        d={`M${polar(17, 20).join(" ")} A17 17 0 0 1 ${polar(17, 110).join(" ")}`}
      />
    </g>
  );
}

function Plate({ ids }: { readonly ids: Ids }): JSX.Element {
  return (
    <g>
      <rect className="rv-p-cast" filter={`url(#${ids.shadow})`} height="110" rx="6" width="280" x="67" y="105" />
      <rect fill={`url(#${ids.plate})`} height="110" rx="6" width="280" x="60" y="95" />
      <clipPath id={ids.clip}>
        <rect height="110" rx="6" width="280" x="60" y="95" />
      </clipPath>
      <g clipPath={`url(#${ids.clip})`}>
        <rect className="rv-p-brush" filter={`url(#${ids.brush})`} height="110" width="280" x="60" y="95" />
        <rect fill={`url(#${ids.sheenBand})`} height="110" width="280" x="60" y="95" />
      </g>
      <rect fill="none" height="108" rx="5.2" stroke={`url(#${ids.bevelV})`} strokeWidth="2.2" width="278" x="61" y="96" />
      <rect className="rv-p-edge" height="110" rx="6" width="280" x="60" y="95" />
      {/* Countersunk holes and the milled slot */}
      <circle cx="100" cy="150" fill="none" r="14.5" stroke={`url(#${ids.bevelIn})`} strokeWidth="3" />
      <Hole cx={100} cy={150} ids={ids} r={11} />
      <circle cx="160" cy="150" fill="none" r="14.5" stroke={`url(#${ids.bevelIn})`} strokeWidth="3" />
      <Hole cx={160} cy={150} ids={ids} r={11} />
      <rect fill={`url(#${ids.bore})`} height="24" rx="12" width="76" x="228" y="138" />
      <rect fill="none" height="22.4" rx="11.2" stroke={`url(#${ids.bevelIn})`} strokeWidth="1.8" width="74.4" x="228.8" y="138.8" />
    </g>
  );
}

function Washer({ ids }: { readonly ids: Ids }): JSX.Element {
  const outer = 90;
  const inner = 38;
  const ring = (dx: number, dy: number): string =>
    `M${CX + dx - outer} ${CY + dy} a${outer} ${outer} 0 1 0 ${outer * 2} 0 a${outer} ${outer} 0 1 0 ${-outer * 2} 0 Z ` +
    `M${CX + dx - inner} ${CY + dy} a${inner} ${inner} 0 1 1 ${inner * 2} 0 a${inner} ${inner} 0 1 1 ${-inner * 2} 0 Z`;
  return (
    <g>
      <path className="rv-p-cast" d={ring(9, 12)} fillRule="evenodd" filter={`url(#${ids.shadow})`} />
      <path d={ring(0, 0)} fill={`url(#${ids.face})`} fillRule="evenodd" />
      <clipPath id={ids.clip}>
        <path clipRule="evenodd" d={ring(0, 0)} />
      </clipPath>
      <g clipPath={`url(#${ids.clip})`}>
        <TurnMarks from={40} step={1.8} to={88} />
        <Sheen ids={ids} radius={outer} />
      </g>
      <circle cx={CX} cy={CY} fill="none" r={outer - 1.2} stroke={`url(#${ids.bevel})`} strokeWidth="2.4" />
      <circle cx={CX} cy={CY} fill="none" r={inner + 1.2} stroke={`url(#${ids.bevelIn})`} strokeWidth="2.4" />
      <circle className="rv-p-edge" cx={CX} cy={CY} r={outer} />
      <circle className="rv-p-edge" cx={CX} cy={CY} r={inner} />
      {/* The flaw: a radial crack from the bore, with a lit lip on one side */}
      <g>
        <path
          className="rv-p-crack-halo"
          d="M233 131.5 L238.5 128 L241 129.2 L246.5 123.4 L250 123.8 L255 118.2 L259.6 117.4 L263.4 112.6 L267.8 110.6"
          filter={`url(#${ids.soft})`}
        />
        <path
          className="rv-p-crack"
          d="M233 131.5 L238.5 128 L241 129.2 L246.5 123.4 L250 123.8 L255 118.2 L259.6 117.4 L263.4 112.6 L267.8 110.6 M250 123.8 L253.5 127.2 L257.2 127.6"
        />
        <path
          className="rv-p-crack-lip"
          d="M234 132.4 L239.4 129 L241.9 130.2 L247.4 124.4 L250.9 124.8 L255.9 119.2 L260.5 118.4 L264.3 113.6"
        />
      </g>
    </g>
  );
}

function Cap({ ids }: { readonly ids: Ids }): JSX.Element {
  const radius = 86;
  const bolts = range(0, 5, 1).map((index) => polar(56, index * 60 - 90));
  return (
    <g>
      <circle className="rv-p-cast" cx={CX + 9} cy={CY + 12} filter={`url(#${ids.shadow})`} r={radius + 2} />
      <circle cx={CX} cy={CY} fill={`url(#${ids.face})`} r={radius} />
      <clipPath id={ids.clip}>
        <circle cx={CX} cy={CY} r={radius} />
      </clipPath>
      <g clipPath={`url(#${ids.clip})`}>
        <TurnMarks from={72} step={1.6} to={84} />
        <circle cx={CX} cy={CY} fill={`url(#${ids.boss})`} r="70" />
        <TurnMarks from={30} step={2} to={68} />
        <Sheen ids={ids} radius={radius} />
      </g>
      {/* The step between the rim and the raised face */}
      <circle cx={CX} cy={CY} fill="none" r="71" stroke={`url(#${ids.bevelIn})`} strokeWidth="2.2" />
      <circle cx={CX} cy={CY} fill="none" r={radius - 1.2} stroke={`url(#${ids.bevel})`} strokeWidth="2.4" />
      <circle className="rv-p-edge" cx={CX} cy={CY} r={radius} />
      {bolts.map(([cx, cy]) => (
        <Bolt cx={cx} cy={cy} ids={ids} key={`${cx}-${cy}`} />
      ))}
      {/* Threaded boss */}
      <circle className="rv-p-cast" cx={CX + 2.5} cy={CY + 3.5} filter={`url(#${ids.soft})`} r="27" />
      <circle cx={CX} cy={CY} fill={`url(#${ids.boss})`} r="26" />
      <g fill="none">
        {range(10, 24, 2.2).map((threadRadius, index) => (
          <circle
            className={index % 2 === 0 ? "rv-p-thread-dark" : "rv-p-thread-light"}
            cx={CX}
            cy={CY}
            key={threadRadius}
            r={threadRadius}
          />
        ))}
      </g>
      <circle cx={CX} cy={CY} fill="none" r="25.2" stroke={`url(#${ids.bevel})`} strokeWidth="1.6" />
      <Hole cx={CX} cy={CY} ids={ids} r={8} />
    </g>
  );
}

const parts: Record<PartKind, (properties: { readonly ids: Ids; readonly pore?: boolean }) => JSX.Element> = {
  flange: Flange,
  plate: Plate,
  washer: Washer,
  cap: Cap,
};

// One idea: what the station camera sees, an invented machined part on a lit bench, drawn in vector.
// The frame is 400×300 (4:3); detection boxes in data.ts use the same units.
export function IndustrialPart({ kind, pore = false }: IndustrialPartProperties): JSX.Element {
  const base = useId().replace(/:/g, "");
  const ids = Object.fromEntries(
    [
      "face",
      "boss",
      "plate",
      "sheenBand",
      "bevel",
      "bevelV",
      "bevelIn",
      "bore",
      "bench",
      "shadow",
      "soft",
      "sheen",
      "grain",
      "brush",
      "clip",
      "grainFade",
      "grainMask",
    ].map((name) => [name, `${base}-${name}`]),
  ) as Ids;
  const Part = parts[kind];

  return (
    <svg aria-hidden="true" className="rv-part" preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 300">
      <defs>
        <radialGradient cx="0.36" cy="0.3" id={ids.face} r="0.85">
          <stop className="rv-s-m0" offset="0" />
          <stop className="rv-s-m1" offset="0.38" />
          <stop className="rv-s-m2" offset="0.72" />
          <stop className="rv-s-m3" offset="1" />
        </radialGradient>
        <radialGradient cx="0.4" cy="0.34" id={ids.boss} r="0.78">
          <stop className="rv-s-m0" offset="0" />
          <stop className="rv-s-m1" offset="0.5" />
          <stop className="rv-s-m3" offset="1" />
        </radialGradient>
        <linearGradient id={ids.plate} x1="0" x2="0" y1="0" y2="1">
          <stop className="rv-s-m0" offset="0" />
          <stop className="rv-s-m1" offset="0.32" />
          <stop className="rv-s-m2" offset="0.78" />
          <stop className="rv-s-m3" offset="1" />
        </linearGradient>
        <linearGradient id={ids.sheenBand} x1="0" x2="1" y1="0" y2="0.25">
          <stop className="rv-s-spec" offset="0.18" stopOpacity="0" />
          <stop className="rv-s-spec" offset="0.36" stopOpacity="0.38" />
          <stop className="rv-s-spec" offset="0.52" stopOpacity="0" />
          <stop className="rv-s-shade" offset="0.8" stopOpacity="0" />
          <stop className="rv-s-shade" offset="1" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id={ids.bevel} x1="0.15" x2="0.85" y1="0.1" y2="0.9">
          <stop className="rv-s-spec" offset="0" stopOpacity="0.95" />
          <stop className="rv-s-spec" offset="0.42" stopOpacity="0" />
          <stop className="rv-s-shade" offset="0.58" stopOpacity="0" />
          <stop className="rv-s-shade" offset="1" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={ids.bevelV} x1="0" x2="0" y1="0" y2="1">
          <stop className="rv-s-spec" offset="0" stopOpacity="0.9" />
          <stop className="rv-s-spec" offset="0.12" stopOpacity="0" />
          <stop className="rv-s-shade" offset="0.86" stopOpacity="0" />
          <stop className="rv-s-shade" offset="1" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={ids.bevelIn} x1="0.15" x2="0.85" y1="0.1" y2="0.9">
          <stop className="rv-s-shade" offset="0" stopOpacity="0.7" />
          <stop className="rv-s-shade" offset="0.42" stopOpacity="0" />
          <stop className="rv-s-spec" offset="0.58" stopOpacity="0" />
          <stop className="rv-s-spec" offset="1" stopOpacity="0.75" />
        </linearGradient>
        <radialGradient cx="0.56" cy="0.6" id={ids.bore} r="0.62">
          <stop className="rv-s-bore0" offset="0.45" />
          <stop className="rv-s-bore1" offset="1" />
        </radialGradient>
        {/* Ring-light pool: reaches the bench's edge tone at the frame's sides, so the frame has no seam */}
        <radialGradient cx="0.5" cy="0.5" id={ids.bench} r="0.5">
          <stop className="rv-s-bench1" offset="0" />
          <stop className="rv-s-bench0" offset="1" />
        </radialGradient>
        <radialGradient cx="0.5" cy="0.5" id={ids.grainFade} r="0.5">
          <stop className="rv-s-spec" offset="0.3" />
          <stop className="rv-s-shade" offset="1" />
        </radialGradient>
        <mask id={ids.grainMask}>
          <rect fill={`url(#${ids.grainFade})`} height="300" width="400" />
        </mask>
        <filter height="160%" id={ids.shadow} width="160%" x="-30%" y="-30%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter height="160%" id={ids.soft} width="160%" x="-30%" y="-30%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <filter height="140%" id={ids.sheen} width="140%" x="-20%" y="-20%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        {/* Sensor grain and brushed steel: noise, stretched along the grinding direction */}
        <filter id={ids.grain}>
          <feTurbulence baseFrequency="0.9" numOctaves="2" seed="4" stitchTiles="stitch" type="fractalNoise" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <filter id={ids.brush} x="0" y="0" width="100%" height="100%">
          <feTurbulence baseFrequency="0.004 0.85" numOctaves="2" seed="7" type="fractalNoise" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.2 0 0 0 -0.9" />
        </filter>
      </defs>

      {/* The bench under the ring light; its edge tone is the view column's, so the frame has no seam */}
      <rect fill={`url(#${ids.bench})`} height="300" width="400" />
      <rect className="rv-p-grain" filter={`url(#${ids.grain})`} height="300" mask={`url(#${ids.grainMask})`} width="400" />

      <Part ids={ids} pore={pore} />
    </svg>
  );
}
