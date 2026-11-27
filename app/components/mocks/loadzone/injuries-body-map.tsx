import type { JSX } from "react";

import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { INJURED_PLAYER, INJURY_MARKS } from "./data";

type Copy = Dictionary["loadzone"]["mocks"]["injuries"];
type Mark = (typeof INJURY_MARKS)["front" | "back"][number];

/**
 * Abstract figure, not a photo: one smooth outline (neck, shoulders, arms clear of
 * the torso, waist, legs with knees) plus a head. Generated once with Catmull-Rom
 * smoothing from a mirrored point list; front and back differ only in the detail lines.
 */
const BODY_PATH =
  "M54 21C55.4 22.3 53.6 26.9 54.4 29C55.1 31.1 56.4 32.2 58.5 33.5C60.6 34.8 64.7 35.2 67 36.5C69.3 37.8 71.2 38.9 72.5 41.5C73.8 44.1 74.2 47.2 75 52C75.8 56.8 76.5 64 77.6 70C78.7 76 80.2 82.3 81.4 88C82.6 93.7 84 99.8 85 104C86 108.2 87.1 110.4 87.4 113C87.7 115.6 87.4 118.5 86.6 119.5C85.8 120.5 83.7 120.9 82.6 119C81.5 117.1 81.1 112.5 80 108C78.9 103.5 77.4 97.5 76 92C74.6 86.5 72.7 80.7 71.4 75C70.1 69.3 68.8 61 68 58C67.2 55 67 55 66.6 57C66.2 59 66.1 65.5 65.6 70C65.1 74.5 63.6 79.7 63.6 84C63.6 88.3 65.1 92 65.6 96C66.1 100 66.5 103 66.6 108C66.7 113 66.3 119.7 66 126C65.7 132.3 64.7 140.3 64.6 146C64.5 151.7 65.6 154.3 65.4 160C65.2 165.7 64.4 173.5 63.6 180C62.8 186.5 60.7 194.7 60.8 199C60.9 203.3 63.6 204.1 64 206C64.4 207.9 64.6 209.8 63 210.5C61.4 211.2 56.2 211.9 54.6 210.5C53 209.1 53.5 206.8 53.4 202C53.3 197.2 53.8 188.7 54 182C54.2 175.3 54.6 168 54.6 162C54.6 156 54 151.7 53.8 146C53.6 140.3 53.7 133.3 53.4 128C53.1 122.7 52.4 116.6 51.8 114C51.2 111.4 50.6 112.5 50 112.5C49.4 112.5 48.8 111.4 48.2 114C47.6 116.6 46.9 122.7 46.6 128C46.3 133.3 46.4 140.3 46.2 146C46 151.7 45.4 156 45.4 162C45.4 168 45.8 175.3 46 182C46.2 188.7 46.7 197.2 46.6 202C46.5 206.8 47 209.1 45.4 210.5C43.8 211.9 38.6 211.2 37 210.5C35.4 209.8 35.6 207.9 36 206C36.4 204.1 39.1 203.3 39.2 199C39.3 194.7 37.2 186.5 36.4 180C35.6 173.5 34.8 165.7 34.6 160C34.4 154.3 35.5 151.7 35.4 146C35.3 140.3 34.3 132.3 34 126C33.7 119.7 33.3 113 33.4 108C33.5 103 33.9 100 34.4 96C34.9 92 36.4 88.3 36.4 84C36.4 79.7 34.9 74.5 34.4 70C33.9 65.5 33.8 59 33.4 57C33 55 32.8 55 32 58C31.2 61 29.9 69.3 28.6 75C27.3 80.7 25.4 86.5 24 92C22.6 97.5 21.1 103.5 20 108C18.9 112.5 18.5 117.1 17.4 119C16.3 120.9 14.2 120.5 13.4 119.5C12.6 118.5 12.3 115.6 12.6 113C12.9 110.4 14 108.2 15 104C16 99.8 17.4 93.7 18.6 88C19.8 82.3 21.3 76 22.4 70C23.5 64 24.2 56.8 25 52C25.8 47.2 26.2 44.1 27.5 41.5C28.8 38.9 30.7 37.8 33 36.5C35.3 35.2 39.4 34.8 41.5 33.5C43.6 32.2 44.9 31.1 45.6 29C46.4 26.9 44.6 22.3 46 21C47.4 19.7 52.6 19.7 54 21Z";

function Silhouette({ back, marks }: { readonly back: boolean; readonly marks: readonly Mark[] }): JSX.Element {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 220">
      <ellipse className="lz-silhouette" cx="50" cy="13" rx="8.5" ry="10.5" />
      <path className="lz-silhouette" d={BODY_PATH} />
      {back ? (
        <path className="lz-silhouette-line" d="M50 34V90M41 46q3 6 2 12M59 46q-3 6-2 12" />
      ) : (
        <path className="lz-silhouette-line" d="M43 37q4 2.5 7 1.5q3 1 7-1.5M50 112.5v-6" />
      )}
      {marks.map((mark) => {
        const closed = mark.status === "closed" ? " is-closed" : "";
        return (
          <g key={`${mark.cx}-${mark.cy}`}>
            <circle className={`lz-mark-ring${closed}`} cx={mark.cx} cy={mark.cy} r={mark.r} />
            <circle className={`lz-mark-badge${closed}`} cx={mark.cx} cy={mark.cy - mark.r} r="6" />
            <text className="lz-mark-count" textAnchor="middle" x={mark.cx} y={mark.cy - mark.r + 3.5}>
              {mark.count}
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
          <div>
            <p className="lz-list-title">{copy.open}</p>
            <div className="lz-list-item">
              <p>
                <span className="lz-item-title block">{copy.openItem.title}</span>
                <span className="lz-item-meta block">{copy.openItem.meta}</span>
              </p>
            </div>
          </div>
          <div>
            <p className="lz-list-title">{copy.closed}</p>
            <div className="lz-list-item">
              <p>
                <span className="lz-item-title block">{copy.closedItem.title}</span>
                <span className="lz-item-meta block">{copy.closedItem.meta}</span>
              </p>
            </div>
          </div>
          <div>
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
          </div>
        </div>
      </div>
    </div>
  );
}
