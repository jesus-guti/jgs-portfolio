"use client";

import {
  BellIcon,
  BroadcastIcon,
  CalendarBlankIcon,
  CaretRightIcon,
  CaretUpDownIcon,
  ChartBarIcon,
  GearIcon,
  IdentificationCardIcon,
  StackIcon,
  MagnifyingGlassPlusIcon,
  MonitorIcon,
  PackageIcon,
  SlidersHorizontalIcon,
  VideoCameraIcon,
  WarningIcon,
  WrenchIcon,
} from "@phosphor-icons/react/dist/ssr";
import { useEffect, useRef, useState, type CSSProperties, type JSX } from "react";

import type { Locale } from "@/lib/i18n/config";

import { CameraPhoto, cameraPhotoSources } from "./camera-photo";
import {
  cameraViews,
  formatInteger,
  historyRows,
  inspections,
  station,
  type CameraView,
  type RelyMockCopy,
} from "./data";
import { RelyLogo } from "./rely-logo";
import { RobotSemaphore } from "./robot-semaphore";
import "./rely-v2-mock.css";

type PreviewerMockProperties = {
  readonly copy: RelyMockCopy;
  readonly label: string;
  readonly locale: Locale;
};

const [front, top, side, alternate, profile] = cameraViews;
const phases = [
  { inspection: inspections[0], cameras: [front, top, side, profile], ok: 0, ko: 1, reset: false },
  { inspection: inspections[0], cameras: [front, top, side, alternate], ok: 0, ko: 1, reset: false },
  ...inspections.slice(1).map((inspection, index) => ({
    inspection, cameras: Array<CameraView>(4).fill(inspection.views[0]), ok: index + 1, ko: 1, reset: false,
  })),
  { inspection: inspections[3], cameras: Array<CameraView>(4).fill(inspections[3].views[0]), ok: 0, ko: 0, reset: true },
];

const photoSizes = "(max-width: 479px) calc(100vw - 78px), (max-width: 780px) calc(50vw - 44px), (max-width: 1120px) calc(46vw - 150px), 365px";
const detailPositions = ["50% 50%", "50% 18%", "50% 50%", "50% 82%"] as const;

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
    let remaining = 900;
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
        ready = Promise.all([...new Set(phases[next].cameras)].map(view => {
          const image = new Image();
          const { src, srcSet } = cameraPhotoSources(view);
          image.sizes = photoSizes;
          image.srcset = srcSet;
          image.src = src;
          return image.decode();
        })).catch(() => undefined);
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
        remaining = phases[next].reset ? 700 : 2500;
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
        remaining = 900;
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

const photoViews = [...cameraViews, ...inspections.slice(1).map(({ views }) => views[0])];

const defectClasses = ["union_fria", "falta_llenado_6375", "defecto_superficial"] as const;
const batchDefects = defectClasses.map((kind) => ({
  kind,
  count: cameraViews.flatMap(({ detections }) => detections).filter((box) => box.kind === kind).length,
}));
const defectTotal = batchDefects.reduce((sum, { count }) => sum + count, 0);

function CameraFrame({
  view,
  name,
  copy,
  priority,
  detail,
}: {
  readonly view: CameraView;
  readonly name: string;
  readonly copy: RelyMockCopy["preview"];
  readonly priority: boolean;
  readonly detail: number;
}): JSX.Element {
  const defects = view.detections.some(({ kind }) => kind !== "ojo");
  const altIndex = photoViews.indexOf(view);
  const top = view.detections.length
    ? Math.max(0, Math.min(...view.detections.map(({ bounds: [, y], label }) => y - (label === "above" ? 36 : 8))))
    : 0;
  const bottom = view.detections.length
    ? Math.min(view.height, Math.max(...view.detections.map(({ bounds: [, y, , height], label }) => y + height + (label === "below" ? 36 : 8))))
    : view.height;
  const framing = {
    "--photo-ratio": 480 / view.height,
    "--coverage-ratio": 480 / (bottom - top),
    "--photo-focus": (top + bottom) / (2 * view.height),
  } as CSSProperties;
  return (
    <>
      <div className="pv-photo" data-detail={detail || undefined} style={{ ...framing, "--detail-position": detailPositions[detail] } as CSSProperties}>
        <CameraPhoto
          alt={detail ? `${name} · ${copy.cameraViews[altIndex]}` : copy.cameraViews[altIndex]}
          priority={priority}
          sizes={photoSizes}
          view={view}
        />
        <svg aria-hidden="true" className="pv-boxes" viewBox={`0 0 480 ${view.height}`}>
          {view.detections.map(({ kind, bounds: [x, y, width, height] }, index) => {
            const geometry = { x, y, width, height, pathLength: 1 };
            return (
              <g className="pv-box" data-kind={kind} key={index} style={{ "--box-delay": `${index * 0.13}s` } as CSSProperties}>
                <rect className="rv-box-halo" {...geometry} />
                <rect className="rv-box-outline" {...geometry} />
                <rect className="rv-box-color" {...geometry} />
              </g>
            );
          })}
        </svg>
        {view.detections.map(({ kind, bounds: [x, y, width, height], label }, index) => {
          const alignEnd = x + width / 2 > 240;
          return (
            <span
              className="pv-box-label rv-mono"
              data-align={alignEnd ? "end" : "start"}
              data-kind={kind}
              data-place={label}
              key={index}
              style={{
                "--box-delay": `${index * 0.13}s`,
                left: `${(x + (alignEnd ? width : 0)) / 4.8}%`,
                top: `${(y + (label === "below" ? height : 0)) / view.height * 100}%`,
              } as CSSProperties}
            >
              {copy.classes[kind]}
            </span>
          );
        })}
      </div>
      <span className="pv-chip rv-mono" data-position={view === side ? "end" : undefined}>
        {detail ? <MagnifyingGlassPlusIcon weight="bold" /> : <VideoCameraIcon weight="fill" />}
        {name}
        <span className="pv-camera-result" data-verdict={defects ? "KO" : "OK"}>{defects ? copy.ko : copy.ok}</span>
      </span>
    </>
  );
}

export function PreviewerMock({ copy, label, locale }: PreviewerMockProperties): JSX.Element {
  const { preview, nav } = copy;
  const panel = preview.panel;
  const { stage, phase, index } = useInspectionCycle();
  const { inspection, cameras, ok, ko, reset } = phase;
  const isGood = inspection.verdict === "OK";
  const inspectionIndex = inspections.indexOf(inspection);
  const history = historyRows.slice(inspections.length - 1 - inspectionIndex, inspections.length + 2 - inspectionIndex);
  const captureDate = new Intl.DateTimeFormat(locale, { dateStyle: "short", timeStyle: "short", timeZone: "UTC" });
  const resetDate = new Intl.DateTimeFormat(locale, {
    day: "numeric", month: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC",
  });
  const startDate = new Date("2025-09-24T12:00:00Z");
  const endDate = new Date("2025-09-24T12:19:00Z");
  const activeDetections = (["ojo", ...defectClasses] as const).flatMap(kind => {
    const count = cameras.reduce((sum, camera) => sum + camera.detections.filter(box => box.kind === kind).length, 0);
    return count ? [{ kind, count }] : [];
  });
  return (
    <div aria-label={label} className="mock-rely-v2 rv-stage" ref={stage} role="img">
      <div className="pv">
        <div className="pv-detections">
          <div className="pv-history-title">{preview.detections}</div>
          <div className="pv-detections-body">
            {activeDetections.length ? activeDetections.map(({ kind, count }) => (
              <div className="pv-detection-item" data-kind={kind} key={kind}>
                <span>{preview.classes[kind]}</span><span className="rv-mono">{count}</span>
              </div>
            )) : <span>{preview.noDefects}</span>}
          </div>
        </div>
        <div className="pv-window">
          <div className="pv-rail">
            <RelyLogo className="pv-logo" />
            <div className="pv-rail-group">
              <span data-current="" title={nav.previewer}><MonitorIcon weight="bold" /></span>
              <span title={nav.analytics}><ChartBarIcon weight="fill" /></span>
              <span title={nav.recipes}><StackIcon weight="fill" /></span>
            </div>
            <div className="pv-rail-group pv-rail-end">
              <span><BroadcastIcon weight="bold" /></span>
              <span><GearIcon weight="fill" /></span>
            </div>
          </div>
          <div className="pv-toolbar">
            <span className="pv-toggle"><span><WrenchIcon weight="fill" /></span></span>
            <SlidersHorizontalIcon weight="bold" />
            <time dateTime="2025-09-24T12:19">{panel.clock}</time>
          </div>
          <div className="pv-cameras-grid">
            {cameras.map((view, cell) => {
              const name = isGood ? (cell === 0 ? (view.name === "ok-3" ? panel.cameras[1] : panel.cameras[0]) : panel.details[cell - 1]) : panel.cameras[cell];
              return (
                <div className="pv-camera-cell" key={cell}>
                  <div className="pv-camera-frame" key={view.name}>
                    <CameraFrame copy={preview} detail={isGood ? cell : 0} name={name} priority={index === 0 && cell === 0} view={view} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="pv-info">
            <div className="pv-ref">
              <strong>REF</strong>
              <CaretRightIcon weight="bold" />
              <span className="rv-mono">{panel.reference}</span>
              <CaretUpDownIcon />
              <SlidersHorizontalIcon weight="bold" />
            </div>
            <div className="pv-panel-body">
              <span className="pv-section-chip">{panel.production}</span>
              <dl className="pv-facts">
                <dt><IdentificationCardIcon />ID</dt>
                <dd className="rv-mono">{inspection.id}</dd>
                <dt><PackageIcon />{preview.batch}</dt><dd>{station.batch}</dd>
                <dt><CalendarBlankIcon />{panel.date}</dt><dd>{captureDate.format(endDate)}</dd>
                <dt><WarningIcon />{preview.defects}</dt><dd>{isGood ? 0 : defectTotal}</dd>
              </dl>
              <div className="pv-summary">
                <span className="pv-section-chip">{panel.summary}</span>
                <div className="pv-tabs">
                  {panel.tabs.map((tab, index) => <span className="pv-tab" data-current={index === 0 ? "" : undefined} key={tab}>{tab}</span>)}
                </div>
                {(["ok", "ko"] as const).map((key) => (
                  <div className="pv-counter" data-count={key} key={key}>
                    <span>{preview[key]}</span>
                    <span className="pv-roll rv-mono">
                      <span className="pv-roll-item" key={key === "ok" ? ok : ko}>{formatInteger(locale, key === "ok" ? ok : ko)}</span>
                    </span>
                  </div>
                ))}
              </div>
              <div className="pv-reset">
                <strong>{panel.lastReset}</strong>
                <dl>
                  <dt>{panel.from}</dt><dd>{resetDate.format(startDate)}</dd>
                  <dt>{panel.to}</dt><dd>{resetDate.format(endDate)}</dd>
                </dl>
                <span className="pv-reset-button rv-mono">{panel.reset}</span>
                <span className="pv-counter-reset" data-visible={reset ? "" : undefined}>{preview.counterReset}</span>
              </div>
              <div className="pv-status">
                <div className="pv-semaphore"><RobotSemaphore faces={[inspection.verdict]} /></div>
                <div className="pv-breakdown" data-visible={ko > 0 ? "" : undefined}>
                  <strong>{panel.batchDefects}</strong>
                  {batchDefects.map(({ kind, count }) => (
                    <div className="pv-defect" data-kind={kind} key={kind}>
                      <span>{preview.classes[kind]}</span>
                      <span className="rv-mono">{count}</span>
                      <span className="pv-defect-track"><span style={{ width: `${(count / defectTotal) * 100}%` }} /></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="pv-foot"><span>v1.4.0</span><BellIcon weight="fill" /></div>
        </div>
        <div className="pv-history">
          <div className="pv-history-title">{preview.history.title}</div>
          <div className="pv-history-cols">
            <span>{preview.history.id}</span><span>{preview.history.recipe}</span><span>{preview.history.result}</span>
          </div>
          <div className="pv-history-window">
            <div className="pv-history-list">
              {history.map(({ id, verdict }) => (
                <div className="pv-history-row" key={id}>
                  <span className="rv-mono">{id}</span>
                  <span>{station.recipe}</span>
                  <span className="pv-camera-result" data-verdict={verdict}>{verdict === "KO" ? preview.ko : preview.ok}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
