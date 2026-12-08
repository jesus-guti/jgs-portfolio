"use client";

import { useLayoutEffect, useRef, useState, type JSX, type ReactNode } from "react";

import {
  DESKTOP_MOCK_WIDTH,
  desktopFitScript,
  desktopMockFit,
} from "@/lib/desktop-mock-fit";

let hydrated = false;

export function DesktopScale({
  children,
  width = DESKTOP_MOCK_WIDTH,
}: {
  readonly children: ReactNode;
  readonly width?: number;
}): JSX.Element {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ scale: number; height?: number }>({ scale: 1 });
  const [includeServerFitScript] = useState(() => !hydrated);

  useLayoutEffect(() => {
    hydrated = true;
    const element = outer.current;
    const content = inner.current;
    if (!element || !content) return;
    const update = () => {
      setFit(desktopMockFit(element.clientWidth, content.offsetHeight, width));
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
      <div
        ref={inner}
        style={{ width, transform: `scale(${fit.scale})`, transformOrigin: "0 0" }}
        suppressHydrationWarning
      >
        {children}
      </div>
      {includeServerFitScript ? (
        <script
          dangerouslySetInnerHTML={{ __html: desktopFitScript(width) }}
        />
      ) : null}
    </div>
  );
}
