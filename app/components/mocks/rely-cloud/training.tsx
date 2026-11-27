import {
  CaretUpDown,
  Check,
  CircleNotch,
  Gauge,
  Info,
  Lightning,
  MagnifyingGlass,
  Plus,
  Target,
} from "@phosphor-icons/react/dist/ssr";
import type { JSX } from "react";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { chartMax, training, validationError } from "./data";
import { MockFrame } from "./mock-frame";

type TrainingProperties = {
  readonly copy: Dictionary["relyCloudCase"]["mocks"]["training"];
  readonly locale: Locale;
};

const yTicks = [12, 8, 4, 0] as const;
const xTicks = [1, 32, 64, 96, 128] as const;

/** Polyline in a 0–100 box; the plot stretches it to its own size. */
const linePoints = validationError
  .map((value, index) => {
    const x = (index / (validationError.length - 1)) * 100;
    const y = 100 - (Math.min(value, chartMax) / chartMax) * 100;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  })
  .join(" ");

// Idea: training is picking a profile and watching the error go down.
export function RelyCloudTraining({
  copy,
  locale,
}: TrainingProperties): JSX.Element {
  const number = new Intl.NumberFormat(locale);
  const percent = new Intl.NumberFormat(locale, { style: "percent" });
  const profiles = [
    { key: "fast", Icon: Lightning, label: copy.profiles.fast },
    { key: "balanced", Icon: Gauge, label: copy.profiles.balanced },
    { key: "quality", Icon: Target, label: copy.profiles.quality },
  ] as const;

  return (
    <MockFrame label={copy.label}>
      <div className="rc-training">
        <div className="rc-training__form">
          <div className="rc-field">
            <span className="rc-field__label">{copy.profile}</span>
            <div className="rc-profiles">
              {profiles.map(({ key, Icon, label }) => (
                <span
                  className={`rc-profile${key === "balanced" ? " is-selected" : ""}`}
                  key={key}
                >
                  <Icon size={18} />
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div className="rc-fields-2">
            <div className="rc-field">
              <span className="rc-field__label">{copy.name}</span>
              <span className="rc-input">{training.name}</span>
            </div>
            <div className="rc-field">
              <span className="rc-field__label">
                {copy.base}
                <Info className="rc-icon-muted" size={14} />
              </span>
              <span className="rc-input">
                {training.base}
                <CaretUpDown className="rc-icon-muted" size={16} />
              </span>
            </div>
          </div>
          <div className="rc-extra">
            <div className="rc-extra__head">
              <span className="rc-field__label">{copy.extra}</span>
              <span className="rc-input rc-input--search">
                <MagnifyingGlass className="rc-icon-muted" size={14} />
                {copy.searchParam}
              </span>
            </div>
            {copy.params.map((param) => (
              <div className="rc-param" key={param.name}>
                <span className="rc-param__name">{param.name}</span>
                <span className="rc-param__help">{param.help}</span>
                <span className="rc-btn rc-btn--outline rc-btn--sm">
                  <Plus size={14} />
                  {copy.add}
                </span>
              </div>
            ))}
          </div>
          <div className="rc-form-foot">
            <span className="rc-btn rc-btn--primary">{copy.create}</span>
          </div>
        </div>

        <div className="rc-training__progress">
          <div className="rc-progress-title">
            {copy.model}: {training.model}
          </div>
          <div className="rc-step">
            <span className="rc-step__check">
              <Check size={14} weight="bold" />
            </span>
            {copy.steps.create}
          </div>
          <div className="rc-step">
            <span className="rc-step__check">
              <Check size={14} weight="bold" />
            </span>
            {copy.steps.snapshot}
          </div>
          <div className="rc-step">
            <CircleNotch className="rc-step__spinner" size={20} />
            {copy.steps.train}
          </div>
          <div className="rc-chart">
            <div className="rc-chart__legend">
              <span>
                <span className="rc-chart__swatch" />
                {copy.valError}
              </span>
            </div>
            <div className="rc-chart__plot">
              {yTicks.map((tick) => (
                <div
                  className="rc-chart__gridline"
                  key={tick}
                  style={{ top: `${100 - (tick / chartMax) * 100}%` }}
                >
                  <span>{tick}</span>
                </div>
              ))}
              <svg
                aria-hidden="true"
                focusable="false"
                preserveAspectRatio="none"
                viewBox="0 0 100 100"
              >
                <polyline
                  className="rc-chart__line"
                  points={linePoints}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
            <div className="rc-chart__x">
              {xTicks.map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>
          </div>
          <div className="rc-epoch">
            <span className="rc-epoch__label">
              {copy.epoch
                .replace("{n}", number.format(training.epoch))
                .replace("{total}", number.format(training.totalEpochs))}
            </span>
            <div className="rc-epoch__bar">
              <span
                className="rc-epoch__fill"
                style={{
                  width: `${(training.epoch / training.totalEpochs) * 100}%`,
                }}
              />
              <span>{training.epoch}</span>
              <span>
                {percent.format(training.epoch / training.totalEpochs)}
              </span>
              <span>{number.format(training.totalEpochs)}</span>
            </div>
          </div>
          <div className="rc-step is-pending">
            <span className="rc-step__pending" />
            {copy.steps.evaluate}
          </div>
        </div>
      </div>
    </MockFrame>
  );
}
