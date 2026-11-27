import {
  ArrowLeft,
  CaretDown,
  CaretRight,
  Cpu,
  GridNine,
  MagnifyingGlass,
  Stack,
  Star,
} from "@phosphor-icons/react/dist/ssr";
import type { JSX, ReactNode } from "react";

import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { dataset, models, project, user } from "./data";

type ShellCopy = Dictionary["relyCloudCase"]["mocks"]["shell"];

type ShellProperties = {
  readonly copy: ShellCopy;
  readonly active: "data" | "models";
  /** Last breadcrumb: the page you are on. */
  readonly page: string;
  readonly action: ReactNode;
  readonly children: ReactNode;
};

/** Lucide at strokeWidth 1 in the product ≈ Phosphor "light". */
const icon = { size: 20, weight: "light" } as const;

/** The Rely Cloud mark (public/rely-logo.png), redrawn as a simple SVG. */
export function RelyMark(): JSX.Element {
  return (
    <svg
      aria-hidden="true"
      className="rc-logo"
      focusable="false"
      viewBox="0 0 100 100"
    >
      <rect className="rc-logo__tile" height="100" rx="10" width="100" />
      <path
        className="rc-logo__stroke"
        d="M14 106 L46 77 Q56 67 44 61 L33 55 Q23 49 23 38 Q23 23 43 23 H68 Q78 23 78 33 V106"
      />
      <rect className="rc-logo__dot" height="12" width="12" x="72" y="76" />
    </svg>
  );
}

/**
 * The Rely Cloud app shell (SideNav + breadcrumb bar). Below 760px of mock
 * width the sidebar hides and the breadcrumb keeps only dataset and page.
 */
export function RelyCloudShell({
  copy,
  active,
  page,
  action,
  children,
}: ShellProperties): JSX.Element {
  return (
    <div className="rc-app">
      <aside className="rc-sidebar">
        <div className="rc-brand">
          <RelyMark />
          <span>Rely Cloud</span>
        </div>
        <div className="rc-sidebar__body">
          <div className="rc-search">
            <MagnifyingGlass size={16} />
            <span>{copy.search}</span>
            <kbd>⌘K</kbd>
          </div>
          <div className="rc-nav-item rc-nav-item--back">
            <ArrowLeft {...icon} className="rc-icon-muted" />
            <span>{copy.back}</span>
          </div>
          <div className="rc-nav-rule" />
          <div className="rc-nav-section">
            <span>{copy.project}</span>
            <span>{project}</span>
          </div>
          <div className="rc-nav-item">
            <Stack {...icon} className="rc-icon-muted" />
            <span>{copy.datasets}</span>
            <CaretRight {...icon} className="rc-icon-muted" />
          </div>
          <div className="rc-nav-rule" />
          <div className="rc-nav-section">
            <span>{copy.dataset}</span>
            <span>{dataset}</span>
          </div>
          <div className={`rc-nav-item${active === "data" ? " is-active" : ""}`}>
            <GridNine {...icon} className="rc-icon-muted" />
            <span>{copy.data}</span>
          </div>
          <div
            className={`rc-nav-item${active === "models" ? " is-active" : ""}`}
          >
            <Cpu {...icon} className="rc-icon-muted" />
            <span>{copy.models}</span>
            <span className="rc-count">{models.length}</span>
          </div>
          <div className="rc-nav-item">
            <Star {...icon} className="rc-icon-muted" />
            <span>{copy.quality}</span>
          </div>
        </div>
        <div className="rc-sidebar__foot">
          <div className="rc-user">
            <span className="rc-avatar">{user.initials}</span>
            <span>{user.name}</span>
            <CaretDown {...icon} className="rc-icon-muted" />
          </div>
        </div>
      </aside>
      <div className="rc-main">
        <div className="rc-topbar">
          <div className="rc-crumbs">
            <span className="rc-crumb-wide">{project}</span>
            <CaretRight className="rc-crumb-wide" size={12} />
            <span className="rc-crumb-wide">{copy.datasets}</span>
            <CaretRight className="rc-crumb-wide" size={12} />
            <span>{dataset}</span>
            <CaretRight size={12} />
            <span className="is-current">{page}</span>
          </div>
          {action}
        </div>
        {children}
      </div>
    </div>
  );
}
