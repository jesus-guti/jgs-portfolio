import type { JSX } from "react";

import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { INJURED_PLAYER, INJURY_MARKS } from "./data";

type Copy = Dictionary["loadzone"]["mocks"]["injuries"];
type Mark = (typeof INJURY_MARKS)["front" | "back"][number];

/** Abstract figure, not a photo: head, torso and four rounded limbs. */
function Silhouette({ back, marks }: { readonly back: boolean; readonly marks: readonly Mark[] }): JSX.Element {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 220">
      <circle className="lz-silhouette" cx="50" cy="17" r="11" />
      <rect className="lz-silhouette" height="10" rx="3" width="10" x="45" y="25" />
      <path className="lz-silhouette" d="M27 42 Q50 32 73 42 L69 104 Q50 110 31 104 Z" />
      <g className="lz-silhouette-limb">
        <path d="M27 46 L21 96 L19 124" />
        <path d="M73 46 L79 96 L81 124" />
        <path d="M41 104 L39 160 L39 204" />
        <path d="M59 104 L61 160 L61 204" />
      </g>
      {back ? (
        <path className="lz-silhouette-line" d="M50 42 L50 98" />
      ) : (
        <path className="lz-silhouette-line" d="M42 36 Q50 42 58 36" />
      )}
      {marks.map((mark) => {
        const closed = mark.status === "closed" ? " is-closed" : "";
        return (
          <g key={`${mark.cx}-${mark.cy}`}>
            <circle className={`lz-mark-ring${closed}`} cx={mark.cx} cy={mark.cy} r={mark.r} />
            <circle className={`lz-mark-badge${closed}`} cx={mark.cx} cy={mark.cy - mark.r} r="6" />
            <text className="lz-mark-count" textAnchor="middle" x={mark.cx} y={mark.cy - mark.r + 3.5}>
              1
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// Idea: la lesión se marca en el cuerpo, no en un desplegable.
export function InjuriesBodyMapMock({ copy }: { readonly copy: Copy }): JSX.Element {
  return (
    <div className="lz-injuries">
      <p className="lz-page-title">{INJURED_PLAYER}</p>
      <div className="lz-tabs mt-3">
        <span className="lz-tab">{copy.tabWellness}</span>
        <span className="lz-tab is-active">{copy.tabInjuries}</span>
      </div>
      <p className="lz-muted lz-small mt-3">{copy.summary}</p>

      <div className="lz-injuries-grid">
        <div className="lz-bodies">
          <div className="lz-body">
            <Silhouette back={false} marks={INJURY_MARKS.front} />
            <span className="lz-pill">
              <span className="is-active">{copy.front}</span>
            </span>
          </div>
          <div className="lz-body">
            <Silhouette back marks={INJURY_MARKS.back} />
            <span className="lz-pill">
              <span className="is-active">{copy.back}</span>
            </span>
          </div>
        </div>

        <div className="lz-lists">
          <section>
            <p className="lz-list-title">{copy.open}</p>
            <div className="lz-list-item">
              <p>
                <span className="lz-item-title block">{copy.openItem.title}</span>
                <span className="lz-item-meta block">{copy.openItem.meta}</span>
              </p>
            </div>
          </section>
          <section>
            <p className="lz-list-title">{copy.closed}</p>
            <div className="lz-list-item">
              <p>
                <span className="lz-item-title block">{copy.closedItem.title}</span>
                <span className="lz-item-meta block">{copy.closedItem.meta}</span>
              </p>
            </div>
          </section>
          <section>
            <p className="lz-list-title">{copy.history}</p>
            {copy.historyItems.map((item, index) => (
              <div className="lz-list-item" key={item.title}>
                <span className={index === 0 ? "lz-dot" : "lz-dot is-closed"} />
                <p>
                  <span className="lz-item-title block">{item.title}</span>
                  <span className="lz-item-meta block">{item.meta}</span>
                </p>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
