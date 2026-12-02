"use client";

import { useLayoutEffect, useRef, useState, type JSX, type ReactNode } from "react";

/** Width of the case column at desktop: the size the Rely mocks are drawn at. */
const DESKTOP_WIDTH = 1072;

/**
 * Rely is a desktop app with no phone layout. Below the desktop width the mock
 * keeps its desktop layout and shrinks as a whole (CSS zoom, so the height
 * follows), instead of reflowing into a column the real app never shows.
 */
export function DesktopScale({ children }: { readonly children: ReactNode }): JSX.Element {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const element = outer.current;
    if (!element) return;
    const update = () => setScale(Math.min(1, element.clientWidth / DESKTOP_WIDTH));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} style={{ width: "100%" }}>
      <div style={{ width: DESKTOP_WIDTH, zoom: scale }}>{children}</div>
    </div>
  );
}
