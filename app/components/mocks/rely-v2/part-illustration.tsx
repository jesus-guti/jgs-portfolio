import { useId, type JSX } from "react";

export type PartVariant = "flange" | "plate" | "washer" | "cap";

type PartIllustrationProperties = {
  readonly variant?: PartVariant;
  /** Adds a small invented surface flaw to the flange, for the overlays preview. */
  readonly pore?: boolean;
};

// One idea: invented steel parts under the camera, drawn instead of photos.
// All four share the 400×250 camera frame, so their detection boxes use the same units.
export function PartIllustration({
  variant = "flange",
  pore = false,
}: PartIllustrationProperties): JSX.Element {
  const id = useId().replace(/:/g, "");
  const plate = `${id}-plate`;
  const hub = `${id}-hub`;

  return (
    <svg
      aria-hidden="true"
      className="rv-part"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 400 250"
    >
      <defs>
        <linearGradient id={plate} x1="0" x2="1" y1="0" y2="1">
          <stop className="rv-stop-light" offset="0" />
          <stop className="rv-stop-mid" offset="0.55" />
          <stop className="rv-stop-dark" offset="1" />
        </linearGradient>
        <radialGradient cx="0.4" cy="0.35" id={hub} r="0.75">
          <stop className="rv-stop-light" offset="0" />
          <stop className="rv-stop-mid" offset="0.6" />
          <stop className="rv-stop-dark" offset="1" />
        </radialGradient>
      </defs>

      <rect className="rv-part-bench" height="250" width="400" />
      <rect className="rv-part-rail" height="14" width="400" y="22" />
      <rect className="rv-part-rail" height="14" width="400" y="214" />

      {variant === "flange" ? <Flange hub={hub} plate={plate} pore={pore} /> : null}
      {variant === "plate" ? <Plate plate={plate} /> : null}
      {variant === "washer" ? <Washer hub={hub} /> : null}
      {variant === "cap" ? <Cap hub={hub} /> : null}
    </svg>
  );
}

function Flange({
  hub,
  plate,
  pore,
}: {
  readonly hub: string;
  readonly plate: string;
  readonly pore: boolean;
}): JSX.Element {
  return (
    <g>
      <rect className="rv-part-shadow" height="168" rx="18" width="168" x="122" y="47" />
      <rect
        className="rv-part-plate"
        fill={`url(#${plate})`}
        height="168"
        rx="18"
        width="168"
        x="116"
        y="41"
      />
      {[58, 76, 94, 112, 130, 148, 166, 184, 196].map((y) => (
        <line className="rv-part-brush" key={y} x1="124" x2="276" y1={y} y2={y + 4} />
      ))}
      {[
        [140, 65],
        [260, 65],
        [140, 185],
        [260, 185],
      ].map(([cx, cy]) => (
        <circle className="rv-part-hole" cx={cx} cy={cy} key={`${cx}-${cy}`} r="8" />
      ))}
      <circle className="rv-part-hub" cx="200" cy="125" fill={`url(#${hub})`} r="54" />
      <circle className="rv-part-ring" cx="200" cy="125" r="44" />
      <circle className="rv-part-bore" cx="200" cy="125" r="24" />
      {pore ? <circle className="rv-part-pore" cx="270" cy="125" r="4" /> : null}
    </g>
  );
}

function Plate({ plate }: { readonly plate: string }): JSX.Element {
  return (
    <g>
      <rect className="rv-part-shadow" height="96" rx="10" width="264" x="74" y="86" />
      <rect
        className="rv-part-plate"
        fill={`url(#${plate})`}
        height="96"
        rx="10"
        width="264"
        x="68"
        y="78"
      />
      {[90, 104, 118, 132, 146, 160].map((y) => (
        <line className="rv-part-brush" key={y} x1="78" x2="322" y1={y} y2={y + 3} />
      ))}
      <rect className="rv-part-hole" height="22" rx="11" width="64" x="104" y="115" />
      <rect className="rv-part-hole" height="22" rx="11" width="64" x="232" y="115" />
      <circle className="rv-part-hole" cx="88" cy="98" r="6" />
      <circle className="rv-part-hole" cx="312" cy="156" r="6" />
    </g>
  );
}

function Washer({ hub }: { readonly hub: string }): JSX.Element {
  return (
    <g>
      <circle className="rv-part-shadow" cx="206" cy="131" r="80" />
      <circle className="rv-part-hub" cx="200" cy="125" fill={`url(#${hub})`} r="80" />
      <circle className="rv-part-ring" cx="200" cy="125" r="64" />
      <circle className="rv-part-bore" cx="200" cy="125" r="34" />
      <path className="rv-part-crack" d="M258 88 L264 96 L261 101 L269 108 L266 113 L274 119" />
    </g>
  );
}

const capBolts = [0, 60, 120, 180, 240, 300].map((degrees) => {
  const radians = (degrees * Math.PI) / 180;
  return {
    cx: (200 + 50 * Math.cos(radians)).toFixed(1),
    cy: (125 + 50 * Math.sin(radians)).toFixed(1),
  };
});

function Cap({ hub }: { readonly hub: string }): JSX.Element {
  return (
    <g>
      <circle className="rv-part-shadow" cx="206" cy="131" r="72" />
      <circle className="rv-part-hub" cx="200" cy="125" fill={`url(#${hub})`} r="72" />
      <circle className="rv-part-ring" cx="200" cy="125" r="62" />
      {capBolts.map(({ cx, cy }) => (
        <circle className="rv-part-hole" cx={cx} cy={cy} key={`${cx}-${cy}`} r="6" />
      ))}
      <circle className="rv-part-boss" cx="200" cy="125" r="22" />
      <circle className="rv-part-bore" cx="200" cy="125" r="12" />
    </g>
  );
}
