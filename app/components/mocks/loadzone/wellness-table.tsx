import {
  CalendarBlank,
  CalendarDots,
  CaretDown,
  ChartBar,
  GearSix,
  Heart,
  ShieldCheck,
  Star,
  Users,
} from "@phosphor-icons/react/dist/ssr";
import type { JSX } from "react";

import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { CLUB, LIMITS, PRODUCT_NAME, WELLNESS_ROWS, type Risk, type WellnessRow } from "./data";

type Copy = Dictionary["loadzone"]["mocks"]["wellness"];
type Tone = "good" | "watch" | "bad";

// Rules from the product's wellness-scales and team-wellness-workspace.utils, for a club
// with wellness limits set (then recovery bars and sleep hours take the traffic tone).
const lowerIsBetter = (value: number, alertAtOrBelow: number): Tone =>
  value <= alertAtOrBelow ? "bad" : value <= alertAtOrBelow + 1 ? "watch" : "good";
const rpeTone = (value: number): Tone =>
  value / 10 <= 0.4 ? "good" : value / 10 <= 0.7 ? "watch" : "bad";
const RISK_LEVEL: Record<Risk, number> = { low: 2, moderate: 3, high: 4 };
const levelTone = (level: number): Tone => (level <= 2 ? "good" : level === 3 ? "watch" : "bad");

function Empty(): JSX.Element {
  return <span className="lz-empty">—</span>;
}

function Recovery({ value }: { readonly value: number }): JSX.Element {
  return (
    <span className="lz-bar">
      <span className="lz-bar-track">
        <span
          className={`lz-bar-fill block lz-fill-${lowerIsBetter(value, LIMITS.recovery)}`}
          style={{ width: `${value * 10}%` }}
        />
      </span>
      <span className="lz-wnum">{value}</span>
    </span>
  );
}

function Battery({ level }: { readonly level: number }): JSX.Element {
  const tone: Tone = level <= 2 ? "bad" : level === 3 ? "watch" : "good";
  return (
    <span className="lz-battery">
      <span className="lz-battery-body">
        <span
          className={`lz-battery-level lz-fill-${tone}`}
          style={{ width: `${Math.max(12, (level / 5) * 72)}%` }}
        />
      </span>
      <span className="lz-battery-cap" />
    </span>
  );
}

const STEP_SIZES = [
  [10, 8],
  [12, 10],
  [12, 14],
  [14, 18],
  [16, 22],
] as const;

function Soreness({ level }: { readonly level: number }): JSX.Element {
  const tone: Tone = level <= 1 ? "good" : level <= 3 ? "watch" : "bad";
  return (
    <span className="lz-steps">
      {STEP_SIZES.map(([width, height], index) => {
        const n = index + 1;
        const on = n <= level;
        return (
          <span
            className={`lz-step${on ? ` lz-fill-${tone}` : ""}${on && n !== level ? " is-dim" : ""}`}
            key={n}
            style={{ width, height }}
          />
        );
      })}
    </span>
  );
}

function Stars({ level }: { readonly level: number }): JSX.Element {
  return (
    <span className="lz-stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star className={n <= level ? "is-on" : undefined} key={n} size={14} weight="fill" />
      ))}
    </span>
  );
}

function RiskCell({ risk, copy }: { readonly risk: Risk; readonly copy: Copy }): JSX.Element {
  const level = RISK_LEVEL[risk];
  const tone = levelTone(level);
  return (
    <span className="lz-risk">
      <span className="lz-thermo">
        <span className="lz-thermo-stem" />
        <span
          className={`lz-thermo-fill lz-fill-${tone}`}
          style={{ height: `${Math.max(20, (level / 5) * 55)}%` }}
        />
        <span className={`lz-thermo-bulb lz-fill-${tone}`} />
      </span>
      <span className="lz-risk-label">{copy.risk[risk]}</span>
    </span>
  );
}

function Row({ row, copy }: { readonly row: WellnessRow; readonly copy: Copy }): JSX.Element {
  const { entry } = row;
  const sleep = entry ? lowerIsBetter(entry.sleepHours, LIMITS.sleepHours) : null;
  return (
    <div className="lz-wrow is-body">
      <span className="lz-wname">{row.name}</span>
      <span>{entry ? <Recovery value={entry.recovery} /> : <Empty />}</span>
      <span className="lz-wide lz-mid-hide">{entry ? <Battery level={entry.energy} /> : <Empty />}</span>
      <span className="lz-wide">{entry ? <Soreness level={entry.soreness} /> : <Empty />}</span>
      <span className={sleep ? `lz-wide lz-mid-hide lz-wnum lz-tone-${sleep}` : "lz-wide lz-mid-hide"}>
        {entry ? entry.sleepHours.toLocaleString(copy.numberLocale) : <Empty />}
      </span>
      <span className="lz-wide">{entry ? <Stars level={entry.sleepQuality} /> : <Empty />}</span>
      <span className={entry?.rpe == null ? "lz-wide" : `lz-wide lz-wnum lz-tone-${rpeTone(entry.rpe)}`}>
        {entry?.rpe == null ? <Empty /> : entry.rpe}
      </span>
      <span>{entry ? <RiskCell copy={copy} risk={entry.risk} /> : <Empty />}</span>
    </div>
  );
}

const NAV: readonly { key: keyof Copy["nav"]; icon: typeof Heart }[] = [
  { key: "wellness", icon: Heart },
  { key: "sessions", icon: CalendarDots },
  { key: "load", icon: ChartBar },
  { key: "players", icon: Users },
  { key: "injuries", icon: Heart },
];

// Idea: el cuerpo técnico ve de un vistazo cómo llega cada jugador.
export function WellnessTableMock({ copy }: { readonly copy: Copy }): JSX.Element {
  const { columns } = copy;
  return (
    <div className="lz-shell">
      <div className="lz-sidebar">
        <div className="lz-club">
          <span className="lz-crest">
            <ShieldCheck size={18} weight="fill" />
          </span>
          {CLUB.name}
        </div>
        <div>
          <p className="lz-nav-label">{copy.operation}</p>
          {NAV.map(({ key, icon: NavIcon }) => (
            <div className={key === "wellness" ? "lz-nav-item is-active" : "lz-nav-item"} key={key}>
              <NavIcon size={16} weight="fill" />
              {copy.nav[key]}
            </div>
          ))}
        </div>
        <div className="mt-auto flex flex-col gap-3">
          <div className="lz-nav-item">
            <GearSix size={16} weight="fill" />
            {copy.nav.settings}
          </div>
          <div className="lz-user">
            <span className="lz-avatar">{CLUB.userInitials}</span>
            <span className="min-w-0">
              <span className="block truncate font-medium">{CLUB.user}</span>
              <span className="lz-faint lz-small block">{copy.role}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="lz-main">
        <div className="lz-page-head">
          <div>
            <p className="lz-eyebrow">{PRODUCT_NAME}</p>
            <p className="lz-page-title">{copy.title}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="lz-control">
              {copy.team}
              <span className="lz-chip">{CLUB.league}</span>
              <CaretDown className="lz-faint" size={14} />
            </span>
            <span className="lz-control">
              <CalendarBlank className="lz-muted" size={15} weight="fill" />
              {copy.date}
            </span>
          </div>
        </div>

        <div className="lz-wtable">
          <div className="lz-wrow is-group">
            <span className="lz-eyebrow lz-wgroup is-pre">{copy.pre}</span>
            <span className="lz-eyebrow lz-wgroup is-post">{copy.post}</span>
          </div>
          <div className="lz-wrow is-head lz-eyebrow">
            <span>{columns.player}</span>
            <span>{columns.recovery}</span>
            <span className="lz-wide lz-mid-hide">{columns.energy}</span>
            <span className="lz-wide">{columns.soreness}</span>
            <span className="lz-wide lz-mid-hide">{columns.sleep}</span>
            <span className="lz-wide">{columns.quality}</span>
            <span className="lz-wide">{columns.rpe}</span>
            <span>{columns.risk}</span>
          </div>
          {WELLNESS_ROWS.map((row) => (
            <Row copy={copy} key={row.name} row={row} />
          ))}
        </div>
      </div>
    </div>
  );
}
