import { CaretDown } from "@phosphor-icons/react/dist/ssr";
import type { JSX } from "react";

import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { EXERCISE } from "./data";

type Copy = Dictionary["loadzone"]["mocks"]["exercise"];

function Section({
  title,
  description,
  columns,
  children,
}: {
  readonly title: string;
  readonly description: string;
  readonly columns: 2 | 3;
  readonly children: JSX.Element[];
}): JSX.Element {
  return (
    <section>
      <p className="lz-section-title">{title}</p>
      <p className="lz-section-desc">{description}</p>
      <div className="lz-section-box">
        <div className={`lz-fields is-${columns}`}>{children}</div>
      </div>
    </section>
  );
}

// Idea: un ejercicio se describe con campos tácticos cerrados, no con texto libre.
export function ExerciseFormMock({ copy }: { readonly copy: Copy }): JSX.Element {
  const numbers = [
    EXERCISE.durationMinutes,
    EXERCISE.widthMeters,
    EXERCISE.lengthMeters,
    EXERCISE.players,
  ];

  return (
    <div className="lz-form">
      <Section columns={3} description={copy.configDescription} title={copy.configTitle}>
        {copy.configFields.map((label, index) => (
          <div className="lz-field" key={label}>
            <span className="lz-label">{label}</span>
            <span className="lz-input">
              <span>{numbers[index]}</span>
            </span>
          </div>
        ))}
      </Section>

      <Section
        columns={2}
        description={copy.classificationDescription}
        title={copy.classificationTitle}
      >
        {copy.selects.map(({ label, value }) => (
          <div className="lz-field" key={label}>
            <span className="lz-label">{label}</span>
            <span className="lz-input">
              <span>{value}</span>
              <CaretDown size={14} />
            </span>
          </div>
        ))}
      </Section>

      <div className="lz-actions">
        <span className="lz-button">{copy.submit}</span>
      </div>
    </div>
  );
}
