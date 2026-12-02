import type { JSX, ReactNode } from "react";

import { DesktopScale } from "../../desktop-scale";
import { MotionToggle } from "./motion-toggle";

type MockFigureProperties = {
  readonly caption: string;
  readonly children: ReactNode;
  /** Label of the pause switch, for mocks that animate. */
  readonly pauseLabel?: string;
};

/**
 * Holds a vector mock instead of a capture; the mock draws its own window frame.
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
      {/* The mock draws its own window frame (rely-v2-mock.css, --arc-*) */}
      <div className="showcase col-span-2">
        <DesktopScale>{children}</DesktopScale>
      </div>
      {pauseLabel ? (
        <div className="col-start-2 row-start-2 mt-5">
          <MotionToggle label={pauseLabel} />
        </div>
      ) : null}
      <figcaption className="col-start-1 row-start-2 mt-6 text-caption text-text-weak">
        {caption}
      </figcaption>
    </figure>
  );
}
