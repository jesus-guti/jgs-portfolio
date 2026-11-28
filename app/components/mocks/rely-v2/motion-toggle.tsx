"use client";

import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { useRef, useState, type JSX } from "react";

// One idea: a keyboard-reachable switch that pauses every animation of the
// mock around it (WCAG 2.2.2). It marks the nearest [data-motion-scope];
// rely-v2-mock.css then sets animation-play-state: paused inside it.
// Hidden with reduced motion, where nothing moves.
export function MotionToggle({ label }: { readonly label: string }): JSX.Element {
  const [paused, setPaused] = useState(false);
  const buttonReference = useRef<HTMLButtonElement>(null);

  function toggle(): void {
    const next = !paused;
    setPaused(next);
    const scope = buttonReference.current?.closest("[data-motion-scope]");
    scope?.toggleAttribute("data-motion-paused", next);
  }

  return (
    <button
      aria-label={label}
      aria-pressed={paused}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded border border-border-general text-text-default transition-colors duration-150 hover:text-text-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-strong motion-reduce:hidden"
      onClick={toggle}
      ref={buttonReference}
      title={label}
      type="button"
    >
      {paused ? (
        <PlayIcon aria-hidden="true" size={16} weight="fill" />
      ) : (
        <PauseIcon aria-hidden="true" size={16} weight="fill" />
      )}
    </button>
  );
}
