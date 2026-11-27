import { CalendarBlank, CheckCircle, Fire } from "@phosphor-icons/react/dist/ssr";
import type { JSX } from "react";

import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { PLAYER } from "./data";

type Copy = Dictionary["loadzone"]["mocks"]["checkIn"];

const fill = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

// Idea: responder cuesta un gesto.
export function PlayerCheckInMock({ copy }: { readonly copy: Copy }): JSX.Element {
  return (
    <div className="lz-player">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="lz-hello">{fill(copy.hello, { name: PLAYER.firstName })}</p>
          <p className="lz-date">
            <CalendarBlank size={14} weight="fill" />
            {copy.date}
          </p>
        </div>
        <span className="lz-streak">
          <Fire className="lz-streak-fire" size={16} weight="fill" />
          {PLAYER.streak}
          <span className="lz-streak-divider" />
          <span className="lz-avatar">{PLAYER.initials}</span>
        </span>
      </div>

      <div className="lz-session">
        <div className="min-w-0">
          <p className="lz-session-title">{copy.session}</p>
          <p className="lz-session-time">{copy.time}</p>
        </div>
        <span className="lz-session-type">{copy.type}</span>
      </div>

      <div className="lz-segmented">
        <span className="is-active">{copy.pre}</span>
        <span>{copy.post}</span>
      </div>

      <div className="lz-progress">
        <span className="lz-progress-dots">
          {Array.from({ length: PLAYER.questions }, (_, index) => (
            <span className={index === 0 ? "is-on" : undefined} key={index} />
          ))}
        </span>
        {fill(copy.progress, { current: 1, total: PLAYER.questions })}
      </div>

      <div className="lz-question">
        <p className="lz-eyebrow">{copy.question}</p>
        <p className="lz-question-title">{copy.title}</p>
        <div>
          <p className="lz-readout">{PLAYER.readout}</p>
          <p className="lz-hint">{copy.hint}</p>
        </div>
        <div className="lz-slider">
          <span className="lz-slider-track" />
          <span className="lz-slider-thumb" />
        </div>
        <div className="lz-anchors">
          <span>{copy.anchorLow}</span>
          <span>{copy.anchorHigh}</span>
        </div>
      </div>

      <div className="lz-submit">
        <span>{fill(copy.answered, { count: PLAYER.answered, total: PLAYER.questions })}</span>
        <span className="lz-submit-button">
          <CheckCircle size={18} weight="fill" />
          {fill(copy.submit, { count: PLAYER.questions })}
        </span>
      </div>
    </div>
  );
}
