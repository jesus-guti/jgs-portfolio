"use client";

import { useLayoutEffect, useRef, useState, type JSX, type ReactNode } from "react";

/** Width of the case column at desktop: the size product mocks are drawn at. */
const DESKTOP_WIDTH = 1072;

/** Set once the page has hydrated: later mounts come from client navigation. */
let hydrated = false;

/**
 * Rely, Rely Cloud, Safe and Sorolla are desktop apps with no phone layout.
 * Below the desktop width a mock keeps its desktop layout and shrinks as a
 * whole (CSS zoom, so the height follows), instead of reflowing into a column
 * the real app never shows.
 *
 * In the server HTML a one-line inline script sizes the mock as soon as it is
 * parsed, so a phone never sees it at full width while the bundle loads (or if
 * it never runs). After hydration a ResizeObserver keeps the zoom in step.
 */
export function DesktopScale({
  children,
  width = DESKTOP_WIDTH,
}: {
  readonly children: ReactNode;
  /** Width the mock is laid out at before it is zoomed to fit. */
  readonly width?: number;
}): JSX.Element {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  // Only the server render (and the hydration that matches it) carries the
  // script: React does not run scripts it renders on the client.
  const [fitInline] = useState(() => !hydrated);

  useLayoutEffect(() => {
    hydrated = true;
    const element = outer.current;
    if (!element) return;
    const update = () => setScale(Math.min(1, element.clientWidth / width));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div ref={outer} style={{ width: "100%" }}>
      {/* The inline script may have set the zoom before React hydrates */}
      <div style={{ width, zoom: scale }} suppressHydrationWarning>
        {children}
      </div>
      {fitInline ? (
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(s){s.previousElementSibling.style.zoom=Math.min(1,s.parentNode.clientWidth/${width})})(document.currentScript)`,
          }}
        />
      ) : null}
    </div>
  );
}
