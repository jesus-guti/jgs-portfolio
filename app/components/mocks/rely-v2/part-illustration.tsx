import { useId, type JSX } from "react";

// One idea: an invented steel flange under the camera, drawn instead of a photo.
// `pore` adds a small invented surface flaw for the overlays preview.
export function PartIllustration({
  pore = false,
}: {
  readonly pore?: boolean;
}): JSX.Element {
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

      <rect
        className="rv-part-shadow"
        height="168"
        rx="18"
        width="168"
        x="122"
        y="47"
      />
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
        <line
          className="rv-part-brush"
          key={y}
          x1="124"
          x2="276"
          y1={y}
          y2={y + 4}
        />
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
    </svg>
  );
}
