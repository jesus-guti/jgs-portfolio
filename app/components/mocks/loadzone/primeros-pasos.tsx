import { CheckCircle, Circle, GearSix, Minus, X } from "@phosphor-icons/react/dist/ssr";
import type { JSX } from "react";

import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { CLUB, SETUP_DONE } from "./data";

type Copy = Dictionary["loadzone"]["mocks"]["setup"];

// Idea: el onboarding es una lista corta que se tacha sola.
export function PrimerosPasosMock({ copy }: { readonly copy: Copy }): JSX.Element {
  const done = SETUP_DONE.filter(Boolean).length;

  return (
    <div className="lz-setup">
      <div className="lz-nav-item">
        <GearSix size={16} weight="fill" />
        {copy.settings}
      </div>

      <div className="lz-setup-card">
        <div className="lz-setup-head">
          <div>
            <p className="lz-setup-title">{copy.title}</p>
            <p className="lz-setup-count">
              {done}/{SETUP_DONE.length}
            </p>
          </div>
          <span className="lz-setup-tools">
            <span>
              <Minus size={14} weight="bold" />
            </span>
            <span>
              <X size={14} weight="bold" />
            </span>
          </span>
        </div>
        {copy.steps.map((step, index) =>
          SETUP_DONE[index] ? (
            <p className="lz-setup-step is-done" key={step}>
              <CheckCircle className="lz-brand-ink" size={16} weight="fill" />
              <span>{step}</span>
            </p>
          ) : (
            <p className="lz-setup-step" key={step}>
              <Circle className="lz-faint" size={16} />
              <span>{step}</span>
            </p>
          ),
        )}
      </div>

      <div className="lz-user">
        <span className="lz-avatar">{CLUB.userInitials}</span>
        <span className="min-w-0">
          <span className="block truncate font-medium">{CLUB.user}</span>
          <span className="lz-faint lz-small block">{copy.role}</span>
        </span>
      </div>
    </div>
  );
}
