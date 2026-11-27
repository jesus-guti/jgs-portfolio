import {
  ArrowLeft,
  BoundingBox,
  CaretLeft,
  CaretRight,
  Eye,
  Hand,
  MagicWand,
  MagnifyingGlass,
  NavigationArrow,
  Polygon,
  Selection,
  Sparkle,
  Square,
  Tag,
} from "@phosphor-icons/react/dist/ssr";
import type { JSX } from "react";

import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { dataset, labellerBoxes, labellerImage, labellerMarks } from "./data";
import { MockFrame } from "./mock-frame";
import { Surface } from "./surface";

type LabellerProperties = {
  readonly copy: Dictionary["relyCloudCase"]["mocks"]["labeller"];
  /** Prefix for SVG ids, unique per page. */
  readonly idPrefix?: string;
};

/** The image lives in a 160×100 space; HTML overlays use percentages. */
const IMAGE_W = 160;
const IMAGE_H = 100;
const pctX = (value: number) => `${(value / IMAGE_W) * 100}%`;
const pctY = (value: number) => `${(value / IMAGE_H) * 100}%`;

const selected = labellerBoxes.find((box) => box.selected);
/** Eight resize handles: corners and edge midpoints of the selected box. */
const handles = selected
  ? [0, 0.5, 1].flatMap((fx) =>
      [0, 0.5, 1]
        .filter((fy) => !(fx === 0.5 && fy === 0.5))
        .map((fy) => ({
          left: pctX(selected.x + selected.w * fx),
          top: pctY(selected.y + selected.h * fy),
        })),
    )
  : [];

// Idea: you label without letting go of the keyboard.
export function RelyCloudLabeller({
  copy,
  idPrefix = "labeller",
}: LabellerProperties): JSX.Element {
  const tools = [
    { key: "select", Icon: NavigationArrow, active: true },
    { key: "wand", Icon: MagicWand },
    { key: "box", Icon: Square },
    { key: "polygon", Icon: Polygon },
    { key: "zoom", Icon: MagnifyingGlass },
    { key: "pan", Icon: Hand },
  ] as const;
  const shortcuts = [
    { key: "B", label: copy.shortcuts.box },
    { key: "V", label: copy.shortcuts.select },
    { key: "P", label: copy.shortcuts.polygon },
    { key: "1–9", label: copy.shortcuts.class },
  ] as const;

  return (
    <MockFrame label={copy.label}>
      <div className="rc-lab">
        <div className="rc-lab__top">
          <div className="rc-crumbs">
            <ArrowLeft size={18} />
            <span className="rc-crumb-wide">{dataset}</span>
            <CaretRight className="rc-crumb-wide" size={12} />
            <span className="is-current">{labellerImage.id}</span>
          </div>
          <span className="rc-pager">
            <CaretLeft size={14} />
            <strong>{labellerImage.index}</strong> / {labellerImage.total}
            <CaretRight size={14} />
          </span>
          <span className="rc-segment">
            <span>{copy.statuses.ignore}</span>
            <span>{copy.statuses.doubt}</span>
            <span className="is-active">{copy.statuses.train}</span>
            <span>{copy.statuses.validation}</span>
          </span>
          <span className="rc-btn rc-btn--primary rc-lab__update">
            {copy.update}
          </span>
        </div>

        <div className="rc-lab__body">
          <div className="rc-lab__tools">
            {tools.map(({ key, Icon, ...tool }) => (
              <span
                className={"active" in tool ? "is-active" : undefined}
                key={key}
              >
                <Icon size={20} weight="light" />
              </span>
            ))}
          </div>

          <div className="rc-stage">
            <div className="rc-canvas">
              <Surface
                boxes={labellerBoxes}
                grain="horizontal"
                height={IMAGE_H}
                id={`${idPrefix}-image`}
                marks={labellerMarks}
                preserveAspectRatio="none"
                seed={29}
                tone={1}
                width={IMAGE_W}
              />
              {labellerBoxes.map((box) => (
                <span
                  className={`rc-chip rc-chip--${box.cls + 1}`}
                  key={`chip-${box.cls}`}
                  style={{ left: pctX(box.x), top: pctY(box.y) }}
                >
                  {copy.classNames[box.cls]}
                </span>
              ))}
              {handles.map((handle) => (
                <span
                  className="rc-handle"
                  key={`${handle.left}-${handle.top}`}
                  style={handle}
                />
              ))}
            </div>
          </div>

          <div className="rc-lab__panel">
            <div className="rc-panel__head">
              <Selection size={18} weight="light" />
              <span>{copy.annotations}</span>
              <Eye className="rc-icon-muted" size={18} />
            </div>
            <div className="rc-panel__list">
              {labellerBoxes.map((box) => (
                <div
                  className={`rc-panel__item${box.selected ? " is-selected" : ""}`}
                  key={`row-${box.cls}`}
                >
                  <BoundingBox
                    className={`rc-cls-${box.cls + 1}`}
                    size={18}
                    weight="bold"
                  />
                  {copy.classNames[box.cls]}
                  <span>{box.cls + 1}</span>
                </div>
              ))}
            </div>
            <div className="rc-panel__head rc-panel__predictions">
              <Sparkle size={18} weight="light" />
              <span>{copy.predictions}</span>
              <span className="rc-switch" />
            </div>
          </div>
        </div>

        <div className="rc-lab__foot">
          <div className="rc-classes">
            <span className="rc-classes__title">
              <Tag size={16} />
              {copy.classes}
            </span>
            {copy.classNames.map((name, index) => (
              <span
                className={`rc-class rc-class--${index + 1}${
                  index === selected?.cls ? " is-active" : ""
                }`}
                key={name}
              >
                {name}
                <span>{index + 1}</span>
              </span>
            ))}
          </div>
          <div className="rc-shortcuts">
            {shortcuts.map((shortcut) => (
              <span className="rc-shortcut" key={shortcut.key}>
                <kbd className="rc-key">{shortcut.key}</kbd>
                {shortcut.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </MockFrame>
  );
}
