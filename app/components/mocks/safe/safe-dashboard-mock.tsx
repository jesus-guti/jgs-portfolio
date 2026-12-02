import {
  CaretDown,
  DotsSixVertical,
  HandGrabbing,
  Info,
  Plus,
  X,
} from "@phosphor-icons/react/dist/ssr";
import { Inter } from "next/font/google";
import type { JSX, ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { DesktopScale } from "../../desktop-scale";
import {
  dailyEvents,
  dailyScaleMax,
  dailyTicks,
  openAlerts,
  ppeCompliance,
  riskBands,
  riskIndex,
  zoneEvents,
  zoneScaleMax,
  zoneTicks,
} from "./data";
import "./safe-mock.css";

/** Safe sets its UI in Inter; the mock loads it only for this frame. */
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-safe-inter",
  display: "swap",
});

type MockCopy = Dictionary["safeCase"]["dashboardMock"];

const seriesClass = ["ms-s1", "ms-s2", "ms-s3"] as const;

/** Safe's base widget: drag grip, title, info, then size selector and remove. The
 * app labels the selector «Tamaño:»; the mock keeps only the chip so titles fit. */
function Widget({
  title,
  size,
  className,
  children,
}: {
  title: string;
  size: string;
  className?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <div className={`ms-widget ${className ?? ""}`}>
      <div className="ms-widget-head">
        <div className="ms-widget-title">
          <DotsSixVertical className="ms-grip" size={18} weight="bold" />
          <span>{title}</span>
          <Info className="ms-info" size={16} />
        </div>
        <div className="ms-controls">
          <span className="ms-size">
            {size}
            <CaretDown size={12} />
          </span>
          <X className="ms-remove" size={16} weight="bold" />
        </div>
      </div>
      <div className="ms-widget-body">{children}</div>
    </div>
  );
}

function Legend({ series }: { series: readonly string[] }): JSX.Element {
  return (
    <div className="ms-legend">
      {series.map((name, index) => (
        <span className="ms-legend-item" key={name}>
          <span className={`ms-swatch ${seriesClass[index]}`} />
          {name}
        </span>
      ))}
    </div>
  );
}

/** Each tick is centred on its gridline: top = (1 − value ÷ max). */
function YAxis({
  ticks,
  max,
}: {
  ticks: readonly number[];
  max: number;
}): JSX.Element {
  return (
    <div className="ms-y">
      {ticks.map((tick) => (
        <span key={tick} style={{ top: `${(1 - tick / max) * 100}%` }}>
          {tick}
        </span>
      ))}
    </div>
  );
}

function ZoneBars({ copy }: { copy: MockCopy }): JSX.Element {
  return (
    <>
      <Legend series={copy.series} />
      <div className="ms-plot">
        <YAxis max={zoneScaleMax} ticks={zoneTicks} />
        <div className="ms-area">
          <div className="ms-bars">
            {zoneEvents.map((values, zone) => (
              <div className="ms-bar-col" key={copy.zones.names[zone]}>
                {values.map((value, series) => (
                  <div
                    className={`ms-seg ${seriesClass[series]}`}
                    key={seriesClass[series]}
                    style={{ height: `${(value / zoneScaleMax) * 100}%` }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="ms-x">
          {copy.zones.names.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
      </div>
    </>
  );
}

function DailyLine({ copy }: { copy: MockCopy }): JSX.Element {
  // Each day sits at the centre of its column, so the labels line up below.
  const points = dailyEvents.map((value, index) => ({
    x: ((index + 0.5) / dailyEvents.length) * 100,
    y: 100 - (value / dailyScaleMax) * 100,
  }));
  const line = points.map((p) => `${p.x},${p.y}`).join(" ");
  const first = points[0];
  const last = points[points.length - 1];
  const peak = points[dailyEvents.indexOf(Math.max(...dailyEvents))];

  return (
    <div className="ms-plot">
      <YAxis max={dailyScaleMax} ticks={dailyTicks} />
      <div className="ms-area">
        <svg
          aria-hidden="true"
          className="ms-line"
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
        >
          <polygon className="ms-line-fill" points={`${first.x},100 ${line} ${last.x},100`} />
          <polyline
            className="ms-line-stroke"
            points={line}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          className="ms-dot"
          style={{ left: `${peak.x}%`, top: `${peak.y}%` }}
        />
      </div>
      <div className="ms-x ms-x-days">
        {copy.daily.days.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
    </div>
  );
}

function PpeRing({
  copy,
  locale,
}: {
  copy: MockCopy;
  locale: Locale;
}): JSX.Element {
  const share = ppeCompliance.compliant / ppeCompliance.detected;
  const radius = 48;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="ms-ring">
      <div className="ms-ring-figure">
        <svg aria-hidden="true" viewBox="0 0 120 120">
          <circle className="ms-ring-track" cx="60" cy="60" r={radius} strokeWidth="12" />
          <circle
            className="ms-ring-value"
            cx="60"
            cy="60"
            r={radius}
            strokeDasharray={`${circumference * share} ${circumference}`}
            strokeWidth="12"
          />
        </svg>
        <div className="ms-ring-label">
          <span className="ms-big">
            {new Intl.NumberFormat(locale, { style: "percent" }).format(share)}
          </span>
          <span className="ms-small">{copy.ppe.label}</span>
        </div>
      </div>
      <span className="ms-small">{copy.ppe.detail}</span>
    </div>
  );
}

function Alerts({ copy }: { copy: MockCopy }): JSX.Element {
  return (
    <ul className="ms-alerts">
      {openAlerts.map((alert, index) => (
        <li className="ms-alert" key={alert.time}>
          <span className={`ms-sev ms-sev-${alert.severity}`} />
          <span className="ms-alert-text">{copy.alerts.items[index]}</span>
          <span className="ms-alert-meta">
            {alert.camera} · {alert.time}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Risk({
  copy,
  locale,
}: {
  copy: MockCopy;
  locale: Locale;
}): JSX.Element {
  return (
    <div className="ms-risk">
      <div className="ms-risk-score">
        <span className="ms-big">
          {new Intl.NumberFormat(locale, { minimumFractionDigits: 2 }).format(
            riskIndex,
          )}
        </span>
        <span className="ms-small">/ 100</span>
      </div>
      <div>
        <div className="ms-category">
          {riskBands.map((band, index) => (
            <span
              className={`ms-band ms-band-${index + 1}`}
              key={band}
              style={{ flex: band }}
            />
          ))}
          <span className="ms-marker" style={{ left: `${riskIndex}%` }} />
        </div>
        <div className="ms-category-scale">
          <span>{copy.risk.low}</span>
          <span>{copy.risk.high}</span>
        </div>
      </div>
    </div>
  );
}

// One idea: in edit mode each user drags, resizes and saves their own widget layout.
export function SafeDashboardMock({
  copy,
  locale,
}: {
  copy: MockCopy;
  locale: Locale;
}): JSX.Element {
  return (
    <figure>
      <div className="showcase">
      <div className="showcase-frame">
        <DesktopScale>
        <div
          aria-label={copy.alt}
          className={`mock-safe ${inter.variable}`}
          role="img"
        >
          <div className="ms-bar">
            <div className="ms-bar-group">
              <span className="ms-btn ms-btn-ghost">
                {copy.layout}
                <CaretDown size={16} />
              </span>
              <span className="ms-divider" />
            </div>
            <div className="ms-bar-group">
              <span className="ms-btn ms-btn-outline">
                <Plus size={16} />
                {copy.addWidget}
              </span>
              <span className="ms-btn ms-btn-outline ms-wide-only">
                {copy.cancel}
              </span>
              <span className="ms-btn ms-btn-primary">{copy.save}</span>
            </div>
            <span className="ms-meta ms-wide-only">{copy.lastUpdate}</span>
          </div>

          <div className="ms-grid">
            <Widget
              className="ms-span-4"
              size="M"
              title={copy.zones.title}
            >
              <ZoneBars copy={copy} />
            </Widget>
            <Widget
              className="ms-span-4 ms-after-slot"
              size="M"
              title={copy.ppe.title}
            >
              <PpeRing copy={copy} locale={locale} />
            </Widget>
            <Widget
              className="ms-span-4 ms-wide-only"
              size="M"
              title={copy.alerts.title}
            >
              <Alerts copy={copy} />
            </Widget>
            <div className="ms-slot ms-span-7">
              <div className="ms-placeholder" />
              <Widget
                className="ms-dragging"
                size="L"
                  title={copy.daily.title}
              >
                <DailyLine copy={copy} />
              </Widget>
              <HandGrabbing className="ms-hand" size={24} weight="fill" />
            </div>
            <Widget
              className="ms-span-5 ms-wide-only"
              size="M"
              title={copy.risk.title}
            >
              <Risk copy={copy} locale={locale} />
            </Widget>
          </div>
        </div>
        </DesktopScale>
      </div>
      </div>
      <figcaption className="mt-3 text-caption text-text-weak">
        {copy.caption}
      </figcaption>
    </figure>
  );
}
