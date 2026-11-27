import type { JSX } from "react";

import type { Locale } from "@/lib/i18n/config";

import {
  formatInteger,
  formatPercent,
  hourlyVolume,
  station,
  type RelyMockCopy,
} from "./data";
import "./rely-v2-mock.css";

type AnalyticsMockProperties = {
  readonly copy: RelyMockCopy;
  readonly label: string;
  readonly locale: Locale;
};

const RING_RADIUS = 27;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;
const Y_MAX = 200;
const Y_TICKS = [200, 150, 100, 50, 0];

/** Points on a 0–100 × 0–100 box; the SVG stretches, strokes do not. */
function chartPoints(): string[] {
  const last = hourlyVolume.length - 1;
  return hourlyVolume.map(
    ({ value }, index) =>
      `${((index / last) * 100).toFixed(2)},${(100 - (value / Y_MAX) * 100).toFixed(2)}`,
  );
}

// One idea: the line's KPIs at a glance.
export function AnalyticsMock({
  copy,
  label,
  locale,
}: AnalyticsMockProperties): JSX.Element {
  const { analytics } = copy;
  const { total, ok, ko } = station.counts;
  const rejectRate = ko / total;
  const firstPass = ok / total;
  const totalLabel = formatInteger(locale, total);
  const rejectRateLabel = formatPercent(locale, rejectRate);
  const firstPassLabel = formatPercent(locale, firstPass);
  const volumeLabel = new Intl.ListFormat(locale).format(
    hourlyVolume.map(({ hour, value }) => `${hour}:00: ${formatInteger(locale, value)}`),
  );
  const accessibleLabel = label
    .replace("{total}", totalLabel)
    .replace("{rejectRate}", rejectRateLabel)
    .replace("{firstPass}", firstPassLabel)
    .replace("{hourlyVolume}", volumeLabel);
  const points = chartPoints();

  return (
    <div aria-label={accessibleLabel} className="mock-rely-v2" role="img">
      <div className="an">
        <div className="an-kpis">
          <div className="an-kpi rv-card">
            <div className="an-kpi-text">
              <span className="an-kpi-title">{analytics.total}</span>
              <span className="an-kpi-value rv-mono">
                {totalLabel}
              </span>
              <span className="an-kpi-note">{analytics.totalNote}</span>
            </div>
          </div>
          <div className="an-kpi rv-card">
            <div className="an-kpi-text">
              <span className="an-kpi-title">{analytics.rejectRate}</span>
              <span className="an-kpi-value an-kpi-value-danger rv-mono">
                {rejectRateLabel}
              </span>
              <span className="an-kpi-note">{analytics.rejectNote}</span>
            </div>
          </div>
          <div className="an-kpi rv-card">
            <div className="an-kpi-text">
              <span className="an-kpi-title">{analytics.firstPass}</span>
              <span className="an-kpi-value rv-mono">
                {firstPassLabel}
              </span>
              <span className="an-kpi-note">{analytics.firstPassNote}</span>
            </div>
            <svg aria-hidden="true" className="an-ring" viewBox="0 0 64 64">
              <circle className="an-ring-track" cx="32" cy="32" r={RING_RADIUS} />
              <circle
                className="an-ring-value"
                cx="32"
                cy="32"
                r={RING_RADIUS}
                strokeDasharray={`${(firstPass * RING_LENGTH).toFixed(2)} ${RING_LENGTH.toFixed(2)}`}
              />
            </svg>
          </div>
        </div>

        <div className="an-chart rv-card">
          <div className="an-chart-head">
            <span className="an-chart-title">{analytics.volume}</span>
            <span className="an-chart-unit">{analytics.pieces}</span>
          </div>
          <div className="an-plot rv-mono">
            <div className="an-y">
              {Y_TICKS.map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>
            <svg
              aria-hidden="true"
              className="an-svg"
              preserveAspectRatio="none"
              viewBox="0 0 100 100"
            >
              {Y_TICKS.map((tick) => {
                const y = 100 - (tick / Y_MAX) * 100;
                return (
                  <line
                    className="an-grid"
                    key={tick}
                    vectorEffect="non-scaling-stroke"
                    x1="0"
                    x2="100"
                    y1={y}
                    y2={y}
                  />
                );
              })}
              <polygon
                className="an-area"
                points={`0,100 ${points.join(" ")} 100,100`}
              />
              <polyline
                className="an-line"
                points={points.join(" ")}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="an-x">
              {hourlyVolume.map(({ hour }) => (
                <span key={hour}>{hour}:00</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
