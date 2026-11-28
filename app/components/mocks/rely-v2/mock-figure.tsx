import type { JSX, ReactNode } from "react";

import { MotionToggle } from "./motion-toggle";

type MockFigureProperties = {
  readonly caption: string;
  readonly children: ReactNode;
  /** Label of the pause switch, for mocks that animate. */
  readonly pauseLabel?: string;
};

/**
 * Same frame as `CaseStudyFigure`, holding a vector mock instead of a capture.
 * An animated mock gets a pause switch beside the caption; the figcaption stays
 * the figure's last child and the grid puts the switch on its row.
 */
export function MockFigure({
  caption,
  children,
  pauseLabel,
}: MockFigureProperties): JSX.Element {
  return (
    <figure
      className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4"
      data-motion-scope={pauseLabel ? "" : undefined}
    >
      <div className="col-span-2 overflow-hidden rounded border border-border-general">
        {children}
      </div>
      {pauseLabel ? (
        <div className="col-start-2 row-start-2 mt-2">
          <MotionToggle label={pauseLabel} />
        </div>
      ) : null}
      <figcaption className="col-start-1 row-start-2 mt-3 text-caption text-text-weak">
        {caption}
      </figcaption>
    </figure>
  );
}
