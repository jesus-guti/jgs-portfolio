import {
  ChartLineIcon,
  CheckCircleIcon,
  CpuIcon,
  DatabaseIcon,
  HashIcon,
  MonitorIcon,
  TreeStructureIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { JSX } from "react";

import type { Locale } from "@/lib/i18n/config";

import { formatInteger, formatScore, station, type RelyMockCopy } from "./data";
import { PartIllustration } from "./part-illustration";
import "./rely-v2-mock.css";

type PreviewerMockProperties = {
  readonly copy: RelyMockCopy;
  readonly label: string;
  readonly locale: Locale;
};

// One idea: a part passes under the camera and the station gives its verdict at once.
export function PreviewerMock({
  copy,
  label,
  locale,
}: PreviewerMockProperties): JSX.Element {
  const { preview, nav } = copy;
  const navItems = [
    { key: "previewer", icon: MonitorIcon, label: nav.previewer, active: true },
    { key: "recipes", icon: TreeStructureIcon, label: nav.recipes },
    { key: "history", icon: DatabaseIcon, label: nav.history },
    { key: "analytics", icon: ChartLineIcon, label: nav.analytics },
    { key: "hardware", icon: CpuIcon, label: nav.hardware },
  ];
  const counts = [
    { key: "total", label: preview.total, value: station.counts.total },
    { key: "ok", label: preview.ok, value: station.counts.ok },
    { key: "ko", label: preview.ko, value: station.counts.ko },
    { key: "rework", label: preview.rework, value: station.counts.rework },
  ];

  return (
    <div aria-label={label} className="mock-rely-v2" role="img">
      <div className="pv">
        <nav aria-hidden="true" className="pv-rail">
          <ul className="pv-rail-list">
            {navItems.map(({ key, icon: Icon, label: itemLabel, active }) => (
              <li
                className="pv-nav"
                data-active={active ? "" : undefined}
                key={key}
              >
                <Icon size={26} weight="fill" />
                {itemLabel}
              </li>
            ))}
          </ul>
        </nav>

        <div className="pv-main rv-card">
          <span className="pv-view-tag">
            <VideoCameraIcon size={14} weight="fill" />
            {preview.view}
          </span>
          <div className="pv-image">
            <PartIllustration />
            <div className="rv-box">
              <span className="rv-box-label rv-mono">
                {preview.detection} {formatScore(locale, station.confidence)}
              </span>
            </div>
          </div>
        </div>

        <div className="pv-panel rv-card">
          <div className="pv-beacon">
            <div className="pv-beacon-lamp" />
          </div>
          <div className="pv-meta">
            <div className="pv-meta-row">
              <TreeStructureIcon size={15} weight="fill" />
              <span className="pv-strong">{station.recipe}</span>
              <span>{station.version}</span>
            </div>
            <div className="pv-meta-row rv-mono">
              <HashIcon size={15} />
              <span>{station.inspectionId}</span>
            </div>
            <div className="pv-meta-row pv-defects">
              <span className="pv-meta-row">
                <CheckCircleIcon size={15} weight="fill" />
                <span className="pv-strong">{preview.defects}</span>
              </span>
              <span className="pv-strong rv-mono">0</span>
            </div>
          </div>
          <div className="pv-counts">
            {counts.map((count) => (
              <div
                className={`pv-count pv-count-${count.key}`}
                key={count.key}
              >
                <span className="pv-count-label">
                  {count.key === "total" ? null : (
                    <span className={`pv-dot pv-dot-${count.key}`} />
                  )}
                  {count.label}
                </span>
                <span className="pv-count-value rv-mono">
                  {formatInteger(locale, count.value)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pv-footer rv-mono">
          {station.telemetry.map((stat) => (
            <span className="pv-stat" key={stat.label}>
              <span className="pv-stat-label">{stat.label}</span>
              <span className="pv-stat-value">{stat.value}</span>
            </span>
          ))}
          <span className="pv-online" />
        </div>
      </div>
    </div>
  );
}
