import {
  ArrowsDownUp,
  Brain,
  FilePlus,
  ImageSquare,
  List,
  Minus,
  Plus,
  Selection,
  SlidersHorizontal,
  Tag,
} from "@phosphor-icons/react/dist/ssr";
import type { JSX } from "react";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { datasetStats, thumbnails } from "./data";
import { MockFrame } from "./mock-frame";
import { RelyCloudShell } from "./shell";
import { Surface } from "./surface";

type DataGridProperties = {
  readonly copy: Dictionary["relyCloudCase"];
  readonly locale: Locale;
  /** Prefix for SVG ids, unique per page. */
  readonly idPrefix?: string;
};

// Idea: the sidebar always says which project and dataset you are in, and each image shows its labels.
export function RelyCloudDataGrid({
  copy,
  locale,
  idPrefix = "grid",
}: DataGridProperties): JSX.Element {
  const { shell, dataGrid } = copy.mocks;
  const number = new Intl.NumberFormat(locale);

  return (
    <MockFrame label={copy.previewAlt}>
      <RelyCloudShell
        action={
          <span className="rc-btn rc-btn--primary">
            <Brain size={18} weight="light" />
            <span className="rc-btn__label--keep">{dataGrid.train}</span>
          </span>
        }
        active="data"
        copy={shell}
        page={shell.data}
      >
        <div className="rc-toolbar">
          <div className="rc-stats">
            <span>
              <ImageSquare size={16} weight="light" />
              {number.format(datasetStats.images)}
            </span>
            <span>
              <Tag size={16} weight="light" />
              {number.format(datasetStats.labels)}
            </span>
          </div>
          <div className="rc-tools">
            <span className="rc-btn rc-btn--outline rc-tools__optional">
              <FilePlus size={18} weight="light" />
              {dataGrid.upload}
            </span>
            <span className="rc-zoom">
              <Minus size={14} />
              <span className="rc-zoom__track" />
              <Plus size={14} />
            </span>
            <span className="rc-tools__sep rc-tools__optional" />
            <span className="rc-btn rc-btn--outline">
              <Selection size={18} weight="light" />
              <span className="rc-btn__label">{dataGrid.select}</span>
            </span>
            <span className="rc-btn rc-btn--outline">
              <ArrowsDownUp size={18} weight="light" />
              <span className="rc-btn__label">{dataGrid.sort}</span>
            </span>
            <span className="rc-btn rc-btn--outline">
              <SlidersHorizontal size={18} weight="light" />
              <span className="rc-btn__label">{dataGrid.filters}</span>
            </span>
            <span className="rc-tools__sep rc-tools__optional" />
            <span className="rc-btn rc-btn--outline rc-tools__optional">
              <List size={18} weight="light" />
              {dataGrid.models}
            </span>
          </div>
        </div>
        <div className="rc-well">
          <div className="rc-grid">
            {thumbnails.map((thumb) => (
              <div className="rc-thumb" key={thumb.id}>
                <Surface
                  boxes={thumb.boxes}
                  edge={thumb.edge}
                  grain={thumb.grain}
                  height={100}
                  id={`${idPrefix}-${thumb.id}`}
                  marks={thumb.marks}
                  seed={thumb.seed}
                  tone={thumb.tone}
                  width={100}
                />
                {thumb.validation ? (
                  <span className="rc-tag">{dataGrid.validation}</span>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </RelyCloudShell>
    </MockFrame>
  );
}
