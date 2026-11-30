"use client";

import {
  ArchiveIcon,
  ChartLineIcon,
  CheckCircleIcon,
  DatabaseIcon,
  MonitorIcon,
  QuestionIcon,
  TreeStructureIcon,
  VideoCameraIcon,
  WarningIcon,
} from "@phosphor-icons/react/dist/ssr";
import { useEffect, useRef, useState, type CSSProperties, type JSX } from "react";

import type { Locale } from "@/lib/i18n/config";

import {
  cameraViews,
  formatInteger,
  inspections,
  historyRows,
  station,
  type RelyMockCopy,
} from "./data";
import { CameraPhoto, cameraPhotoSources } from "./camera-photo";
import { RelyLogo } from "./rely-logo";
import { RobotSemaphore } from "./robot-semaphore";
import "./rely-v2-mock.css";

type PreviewerMockProperties = {
  readonly copy: RelyMockCopy;
  readonly label: string;
  readonly locale: Locale;
};

const countKeys = ["total", "ok", "ko", "rework"] as const;
const photoSizes = "(max-width: 479px) calc(100vw - 114px), (max-width: 719px) 82vw, 480px";
const passingInspections = inspections.slice(1);
const photos = [...cameraViews, ...passingInspections.map(({ views }) => views[0])];
const phases = [
  ...cameraViews.map((view) => ({ view, inspection: inspections[0], ok: 0, ko: 1, duration: 2000, reset: false })),
  ...passingInspections.map((inspection, index) => ({
    view: inspection.views[0], inspection, ok: index + 1, ko: 1, duration: 2500, reset: false,
  })),
  { view: inspections[3].views[0], inspection: inspections[3], ok: 0, ko: 0, duration: 700, reset: true },
];

function useInspectionCycle() {
  const stage = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const scope = element.closest("[data-motion-scope]");
    let onscreen = false;
    let active = false;
    let disposed = false;
    let cursor = 0;
    let remaining = phases[0].duration;
    let started = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let ready: Promise<unknown> | undefined;
    let prepared = -1;
    let generation = 0;

    function pause() {
      if (!active) return;
      active = false;
      generation++;
      clearTimeout(timer);
      remaining = Math.max(0, remaining - (performance.now() - started));
    }

    function schedule() {
      if (active || disposed || !motion.matches || !onscreen || scope?.hasAttribute("data-motion-paused")) return;
      const next = (cursor + 1) % phases.length;
      if (prepared !== next) {
        prepared = next;
        const image = new Image();
        const { src, srcSet } = cameraPhotoSources(phases[next].view);
        image.sizes = photoSizes;
        image.srcset = srcSet;
        image.src = src;
        ready = image.decode().catch(() => undefined);
      }
      active = true;
      started = performance.now();
      const scheduled = ++generation;
      timer = setTimeout(async () => {
        await ready;
        if (disposed || scheduled !== generation || !active || !motion.matches) return;
        active = false;
        cursor = next;
        setIndex(next);
        remaining = phases[next].duration;
        schedule();
      }, remaining);
    }

    function refresh() {
      if (motion.matches && onscreen && !scope?.hasAttribute("data-motion-paused")) schedule();
      else pause();
    }

    function onMotionChange() {
      pause();
      if (!motion.matches) {
        cursor = 0;
        remaining = phases[0].duration;
        prepared = -1;
        ready = undefined;
        setIndex(0);
      }
      refresh();
    }

    const intersection = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      refresh();
    });
    intersection.observe(element);

    const mutation = new MutationObserver(refresh);
    if (scope) mutation.observe(scope, { attributes: true, attributeFilter: ["data-motion-paused"] });
    motion.addEventListener("change", onMotionChange);
    return () => {
      disposed = true;
      pause();
      intersection.disconnect();
      mutation.disconnect();
      motion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return { stage, phase: phases[index], index };
}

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
  ];
  const { stage, phase, index } = useInspectionCycle();
  const { view, inspection, ok, ko, reset } = phase;
  const photoIndex = photos.indexOf(view);
  const camera = photoIndex < cameraViews.length ? photoIndex + 1 : view.name === "ok-3" ? 2 : 1;
  const cameraVerdict = view.detections.some(({ kind }) => kind !== "ojo") ? "KO" : "OK";
  const defectCount = inspection.views.flatMap(({ detections }) => detections).filter(({ kind }) => kind !== "ojo").length;
  const historyStart = inspections.length - 1 - inspections.indexOf(inspection);
  const counts = { total: ok + ko, ok, ko, rework: 0 };
  const countLabels = {
    total: preview.total,
    ok: preview.ok,
    ko: preview.ko,
    rework: preview.rework,
  };
  return (
    <div aria-label={label} className="mock-rely-v2 rv-stage" ref={stage} role="img">
      <div className="pv">
        {/* The app window, in its soft grey Arc-like frame: rail, main card and footer band */}
        <div className="pv-window">
          {/* Station chrome, flat inside the window: the rail (station-chrome.tsx) */}
          <div className="pv-rail">
            <RelyLogo className="pv-logo" />
            <ul className="pv-nav">
              {navItems.map(({ key, icon: Icon, label: itemLabel, active }) => (
                <li
                  className="pv-nav-item"
                  data-active={active ? "" : undefined}
                  key={key}
                >
                  <Icon className="pv-nav-icon" weight="fill" />
                  <span>{itemLabel}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Level 1: the main card, views and info panel side by side (station-previewer.tsx) */}
          <div className="pv-card">
            <div className="pv-views">
              <div className="pv-image">
                <div className="pv-frame" key={view.name}>
                  <div className="pv-photo" style={{ "--photo-ratio": 480 / view.height } as CSSProperties}>
                    <CameraPhoto
                      alt={preview.cameraViews[photoIndex]}
                      priority={index === 0}
                      sizes={photoSizes}
                      view={view}
                    />
                    <svg aria-hidden="true" className="pv-boxes" viewBox={`0 0 480 ${view.height}`}>
                      {view.detections.map(({ kind, bounds: [x, y, width, height] }, index) => {
                        const geometry = { x, y, width, height, pathLength: 1 };
                        return (
                          <g className="pv-box" data-kind={kind} key={index} style={{ "--box-delay": `${index * 0.18}s` } as CSSProperties}>
                            <rect className="rv-detection-rect" {...geometry} />
                          </g>
                        );
                      })}
                    </svg>
                    {view.detections.map(({ kind, bounds: [x, y, , height], label }, index) => (
                      <span
                        className="rv-detection-label"
                        data-kind={kind}
                        data-place={label}
                        key={index}
                        style={{
                          "--box-delay": `${index * 0.18}s`,
                          "--label-x": `${x / 4.8}%`,
                          top: `${(y + (label === "below" ? height : 0)) / view.height * 100}%`,
                        } as CSSProperties}
                      >
                        {preview.classes[kind]}
                      </span>
                    ))}
                  </div>
                  <span className="pv-chip">
                    <VideoCameraIcon className="pv-chip-icon" weight="fill" />
                    {preview.camera} {camera}
                  </span>
                </div>
              </div>
              <div className="pv-cameras" aria-hidden="true">
                {cameraViews.map((view, slot) => (
                  <div className="pv-camera" data-active={view === phase.view ? "" : undefined} key={view.name}>
                    <CameraPhoto alt="" sizes="110px" lazy view={view} />
                    <span>{slot + 1}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pv-info">
              <div className="pv-semaphore">
                <RobotSemaphore faces={[inspection.verdict]} />
              </div>
              <div className="pv-sections">
                <div className="pv-facts">
                  <p className="pv-recipe">
                    <TreeStructureIcon className="pv-icon" weight="fill" />
                    <span>{station.recipe}</span>
                    <span>{station.version}</span>
                  </p>
                  <span className="pv-element rv-mono">{inspection.id}</span>
                  <div className="pv-fact">
                    {inspection.verdict === "KO" ? <WarningIcon className="pv-icon pv-tone-ko" /> : <CheckCircleIcon className="pv-icon pv-tone-ok" />}
                    <span className="pv-fact-label">{preview.defects}</span>
                    <span className="pv-fact-value">{defectCount}</span>
                  </div>
                  <div className="pv-fact">
                    <ArchiveIcon className="pv-icon" />
                    <span className="pv-fact-label">{preview.batch}</span>
                    <span className="pv-fact-value">{station.batch}</span>
                  </div>
                </div>

                <div className="pv-summary">
                  <div className="pv-tabs">
                    <span className="pv-tab">{preview.tabs.today}</span>
                    <span className="pv-tab">{preview.tabs.lastHour}</span>
                    <span className="pv-tab" data-active="">
                      {preview.tabs.sinceReset}
                    </span>
                  </div>
                  <div className="pv-metrics">
                    {countKeys.map((key) => (
                      <div
                        className="pv-metric"
                        data-metric={key}
                        key={key}
                      >
                        <span className="pv-metric-label">
                          {key === "total" ? null : (
                            <span className="pv-dot" data-metric={key} />
                          )}
                          {countLabels[key]}
                          {key === "total" ? (
                            <span className="pv-counter-reset" data-visible={reset ? "" : undefined}>{preview.counterReset}</span>
                          ) : null}
                        </span>
                        <span className="pv-roll pv-metric-value rv-mono">
                          <span className="pv-roll-item" key={counts[key]}>{formatInteger(locale, counts[key])}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer band: guide under the rail, host telemetry at the end (station-host-stats-bar.tsx) */}
          <div className="pv-footer">
            <span className="pv-help" title={preview.help}>
              <QuestionIcon className="pv-icon" weight="bold" />
            </span>
            <div className="pv-stats">
              {station.telemetry.map((stat) => (
                <span className="pv-stat" key={stat.label}>
                  <span className="pv-stat-label">{stat.label}</span>
                  <span className="pv-stat-value rv-mono" data-tone={stat.tone}>
                    {stat.value}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Level 3, outside the window and over it: what the detector found on this part, written line by line */}
        <div className="pv-float pv-detect">
          <div className="pv-float-head">
            {preview.detections}
          </div>
          <div className="pv-detect-body">
            <dl className="pv-detect-lines">
              <div className="pv-line">
                <dt>{preview.camera} {camera}</dt>
                <dd><span className="pv-badge" data-verdict={cameraVerdict}>{cameraVerdict === "KO" ? preview.ko : preview.ok}</span></dd>
              </div>
              {[...new Set(view.detections.map(({ kind }) => kind))].map((kind) => (
                <div className="pv-line" key={kind}>
                  <dt><span className="pv-dot pv-detection-dot" data-kind={kind} />{preview.classes[kind]}</dt>
                  <dd>{view.detections.filter((box) => box.kind === kind).length}</dd>
                </div>
              ))}
              {view.detections.length === 0 && <div className="pv-line"><dt>{preview.noDefects}</dt></div>}
            </dl>
          </div>
        </div>

        {/* Level 2, outside the window and over it: the history; each new part enters at the top and pushes the rest down */}
        <div className="pv-float pv-history">
          <div className="pv-float-head">{preview.history.title}</div>
          <div className="pv-history-cols">
            <span>{preview.history.id}</span>
            <span>{preview.history.recipe}</span>
            <span>{preview.history.result}</span>
          </div>
          <div className="pv-history-window">
            <div className="pv-history-list">
              {historyRows.slice(historyStart, historyStart + 4).map(({ id, verdict }) => (
                <div
                  className="pv-history-row"
                  key={id}
                >
                  <span className="rv-mono">{id}</span>
                  <span className="pv-history-recipe">{station.recipe}</span>
                  <span className="pv-badge" data-verdict={verdict}>
                    {verdict === "KO" ? preview.ko : preview.ok}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
