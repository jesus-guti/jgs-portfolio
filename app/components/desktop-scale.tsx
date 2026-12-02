"use client";

import { useLayoutEffect, useRef, useState, type JSX, type ReactNode } from "react";

/** Width of the case column at desktop: the size product mocks are drawn at. */
const DESKTOP_WIDTH = 1072;

/**
 * Rely, Rely Cloud, Safe and Sorolla are desktop apps with no phone layout.
 * Below the desktop width a mock keeps its desktop layout and shrinks as a
 * whole (CSS zoom, so the height follows), instead of reflowing into a column
 * the real app never shows.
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

  useLayoutEffect(() => {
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
      <div style={{ width, zoom: scale }}>{children}</div>
    </div>
  );
}
