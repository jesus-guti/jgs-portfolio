import type { JSX, ReactNode } from "react";

import { DesktopScale } from "../../desktop-scale";
import "./rely-cloud-mock.css";

type MockFrameProperties = {
  /** What a screen reader hears instead of the decorative UI. */
  readonly label: string;
  readonly children: ReactNode;
};

/**
 * Root of every Rely Cloud mock: scopes the product tokens and turns the
 * whole static UI into one image for assistive tech. Nothing inside is
 * focusable; text stays real and selectable.
 */
export function MockFrame({ label, children }: MockFrameProperties): JSX.Element {
  return (
    <div aria-label={label} className="mock-rely-cloud" role="img">
      {children}
    </div>
  );
}

type MockFigureProperties = {
  readonly caption: string;
  readonly children: ReactNode;
};

/** Case-study frame: the mock on the shared showcase stage. */
export function MockFigure({
  caption,
  children,
}: MockFigureProperties): JSX.Element {
  return (
    <figure className="mb-8">
      <div className="showcase">
        <div className="showcase-frame">
          <DesktopScale>{children}</DesktopScale>
        </div>
      </div>
      <figcaption className="mt-3 text-caption text-text-weak">
        {caption}
      </figcaption>
    </figure>
  );
}
