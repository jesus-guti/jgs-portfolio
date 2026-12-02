import type { JSX, ReactNode } from "react";

import { PlayerPhoneFrame } from "../../../[lang]/projects/loadzone/player-phone-frame";
import { DesktopScale } from "../../desktop-scale";
import "./loadzone-mock.css";

type MockFigureProperties = {
  readonly label: string;
  readonly caption: string;
  readonly children: ReactNode;
  /** `phone`: no frame (the phone is the frame) and a centred caption. */
  readonly variant?: "wide" | "narrow" | "phone";
};

/**
 * Frame for a Loadzone mock: the shared showcase stage and the portfolio
 * caption. The mock itself is one `role="img"` for screen readers;
 * its text stays real and selectable for everyone else.
 */
export function MockFigure({
  label,
  caption,
  children,
  variant = "wide",
}: MockFigureProperties): JSX.Element {
  const canvas = (
    <div
      aria-label={label}
      className={variant === "phone" ? "mock-loadzone is-player" : "mock-loadzone"}
      role="img"
    >
      {children}
    </div>
  );

  if (variant === "phone") {
    return (
      <figure className="mb-8">
        <div className="showcase">
          <PlayerPhoneFrame fill>{canvas}</PlayerPhoneFrame>
        </div>
        <figcaption className="mt-3 text-center text-caption text-text-weak">
          {caption}
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className="mb-8">
      <div className="showcase">
        {variant === "narrow" ? (
          <div className="showcase-frame mx-auto max-w-[18rem]">{canvas}</div>
        ) : (
          // The coach's screens are desktop: kept whole and zoomed to fit
          <div className="showcase-frame">
            <DesktopScale>{canvas}</DesktopScale>
          </div>
        )}
      </div>
      <figcaption className="mt-3 text-caption text-text-weak">{caption}</figcaption>
    </figure>
  );
}
