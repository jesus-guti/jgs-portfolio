import {
  DotsThreeVertical,
  FilePlus,
  MagnifyingGlass,
} from "@phosphor-icons/react/dist/ssr";
import type { JSX } from "react";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { models } from "./data";
import { MockFrame } from "./mock-frame";
import { RelyCloudShell } from "./shell";

type ModelsTableProperties = {
  readonly copy: Dictionary["relyCloudCase"]["mocks"];
  readonly locale: Locale;
};

// Idea: the same layout serves data and models.
export function RelyCloudModelsTable({
  copy,
  locale,
}: ModelsTableProperties): JSX.Element {
  const { shell, models: page } = copy;
  const date = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
  const number = new Intl.NumberFormat(locale);

  return (
    <MockFrame label={page.label}>
      <RelyCloudShell
        action={
          <span className="rc-btn rc-btn--primary">
            <FilePlus size={18} weight="light" />
            <span className="rc-btn__label">{page.upload}</span>
          </span>
        }
        active="models"
        copy={shell}
        page={shell.models}
      >
        <div className="rc-models">
          <div className="rc-filter">
            <MagnifyingGlass size={16} />
            <span>{page.filter}</span>
          </div>
          <table className="rc-table">
            <thead>
              <tr>
                <th>{page.columns.name}</th>
                <th>{page.columns.status}</th>
                <th className="rc-col-wide">{page.columns.created}</th>
                <th className="rc-col-wide">{page.columns.base}</th>
                <th className="rc-num">{page.columns.epochs}</th>
                <th className="rc-col-kebab rc-col-wide" />
              </tr>
            </thead>
            <tbody>
              {models.map((model) => (
                <tr key={model.name}>
                  <td>
                    <span
                      className={`rc-table__name${model.isNew ? " is-new" : ""}`}
                    >
                      {model.name}
                      {model.isNew ? <span className="rc-dot" /> : null}
                    </span>
                  </td>
                  <td>
                    <span className={`rc-badge rc-badge--${model.status}`}>
                      {page.status[model.status]}
                    </span>
                  </td>
                  <td className="rc-col-wide">
                    {date.format(new Date(model.created))}
                  </td>
                  <td className="rc-col-wide">{model.base}</td>
                  <td className="rc-num">{number.format(model.epochs)}</td>
                  <td className="rc-col-kebab rc-col-wide">
                    <DotsThreeVertical size={18} weight="bold" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RelyCloudShell>
    </MockFrame>
  );
}
