import type { JSX, ReactNode } from "react";

type MockFigureProperties = {
  readonly caption: string;
  readonly children: ReactNode;
};

/** Same frame as `CaseStudyFigure`, holding a vector mock instead of a capture. */
export function MockFigure({ caption, children }: MockFigureProperties): JSX.Element {
  return (
    <figure className="mb-8">
      <div className="overflow-hidden rounded border border-border-general">
        {children}
      </div>
      <figcaption className="mt-3 text-caption text-text-weak">
        {caption}
      </figcaption>
    </figure>
  );
}
