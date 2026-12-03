"use client";

import { useLayoutEffect, useRef, useState, type JSX, type ReactNode } from "react";

/** Width of the case column at desktop: the size product mocks are drawn at. */
const DESKTOP_WIDTH = 1072;

/** Set once the page has hydrated: later mounts come from client navigation. */
let hydrated = false;

/**
 * Rely, Rely Cloud, Safe and Sorolla are desktop apps with no phone layout.
 * Below the desktop width a mock keeps its desktop layout and shrinks as a
 * whole, instead of reflowing into a column the real app never shows.
 *
 * It scales with a transform, not CSS zoom: WebKit (every iOS browser)
 * evaluates container queries against the zoomed size, so a zoomed mock fell
 * into its own narrow layouts. A transform leaves layout at full width; the
 * outer box takes the scaled height by hand.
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
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ scale: number; height?: number }>({ scale: 1 });
  // Only the server render (and the hydration that matches it) carries the
  // script: React does not run scripts it renders on the client.
  const [fitInline] = useState(() => !hydrated);

  useLayoutEffect(() => {
    hydrated = true;
    const element = outer.current;
    const content = inner.current;
    if (!element || !content) return;
    const update = () => {
      const scale = Math.min(1, element.clientWidth / width);
      setFit({ scale, height: content.offsetHeight * scale });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    observer.observe(content);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div
      ref={outer}
      style={{ width: "100%", height: fit.height, overflow: "hidden" }}
      suppressHydrationWarning
    >
      {/* The inline script may have set the scale before React hydrates */}
      <div
        ref={inner}
        style={{ width, transform: `scale(${fit.scale})`, transformOrigin: "0 0" }}
        suppressHydrationWarning
      >
        {children}
      </div>
      {fitInline ? (
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(s){var o=s.parentNode,i=s.previousElementSibling,k=Math.min(1,o.clientWidth/${width});i.style.transform="scale("+k+")";o.style.height=i.offsetHeight*k+"px"})(document.currentScript)`,
          }}
        />
      ) : null}
    </div>
  );
}
