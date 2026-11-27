import {
  ArrowLeftIcon,
  CameraIcon,
  DatabaseIcon,
  EyeIcon,
  FolderIcon,
  GitMergeIcon,
  LightbulbIcon,
  LightningIcon,
  MagnifyingGlassIcon,
  PlayCircleIcon,
  ScanIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import type { JSX } from "react";

import { flowModel, station, type RelyMockCopy } from "./data";
import "./rely-v2-mock.css";

type RecipeFlowMockProperties = {
  readonly copy: RelyMockCopy;
  readonly label: string;
};

type FlowNode = {
  readonly position: string;
  readonly kind: string;
  readonly icon: Icon;
  readonly label: string;
  readonly prefix?: string;
  readonly fact: string;
  /** Replaces the fact line in the narrow chain, where the branch needs naming. */
  readonly narrowFact?: string;
  readonly hasInput: boolean;
  readonly hasOutput: boolean;
  readonly branch?: boolean;
};

/**
 * Edges on the 828×180 stage. Ports sit at node mid-height (y = top + 32),
 * outputs at left + 147, inputs at left − 7; branches use a smooth step.
 */
const edges = [
  "M147 62 H165",
  "M319 62 H323 Q328 62 328 57 V37 Q328 32 333 32 H337",
  "M319 62 H323 Q328 62 328 67 V139 Q328 144 333 144 H337",
  "M491 32 H509",
  "M663 32 H681",
];

// One idea: a recipe is a no-code flow of connected nodes the engineer deploys.
export function RecipeFlowMock({
  copy,
  label,
}: RecipeFlowMockProperties): JSX.Element {
  const { flow } = copy;
  // DOM order is the narrow reading order; the wide stage positions by `data-pos`.
  const nodes: FlowNode[] = [
    {
      position: "trigger",
      kind: "inject",
      icon: LightningIcon,
      label: flow.nodes.trigger,
      fact: flow.facts.trigger,
      hasInput: false,
      hasOutput: true,
    },
    {
      position: "images",
      kind: "folder",
      icon: FolderIcon,
      label: flow.nodes.images,
      fact: flow.facts.images,
      hasInput: true,
      hasOutput: true,
    },
    {
      position: "live",
      kind: "preview",
      icon: EyeIcon,
      label: flow.nodes.live,
      fact: flow.facts.live,
      narrowFact: flow.facts.liveBranch,
      hasInput: true,
      hasOutput: false,
      branch: true,
    },
    {
      position: "detector",
      kind: "detector",
      icon: ScanIcon,
      label: flow.nodes.detector,
      prefix: flow.facts.detector,
      fact: flowModel,
      hasInput: true,
      hasOutput: true,
    },
    {
      position: "evaluation",
      kind: "condition",
      icon: GitMergeIcon,
      label: flow.nodes.evaluation,
      prefix: flow.facts.evaluation,
      fact: flow.facts.evaluationRule,
      hasInput: true,
      hasOutput: true,
    },
    {
      position: "result",
      kind: "sink",
      icon: DatabaseIcon,
      label: flow.nodes.result,
      fact: flow.facts.result,
      hasInput: true,
      hasOutput: false,
    },
  ];
  const catalog = [
    {
      title: flow.categories.capture,
      items: [
        { kind: "camera", icon: CameraIcon, label: flow.catalog.industrialCamera, active: true },
        { kind: "folder", icon: FolderIcon, label: flow.catalog.folderImages },
      ],
    },
    {
      title: flow.categories.detection,
      items: [
        { kind: "classifier", icon: ScanIcon, label: flow.catalog.classification },
        { kind: "detector", icon: ScanIcon, label: flow.catalog.detector },
        { kind: "segmentation", icon: ScanIcon, label: flow.catalog.segmentation },
      ],
    },
    {
      title: flow.categories.io,
      items: [{ kind: "beacon", icon: LightbulbIcon, label: flow.catalog.beacon }],
    },
  ];

  return (
    <div aria-label={label} className="mock-rely-v2" role="img">
      <div className="fl-head">
        <div className="fl-title">
          <ArrowLeftIcon size={16} />
          <span className="fl-name">{station.recipe}</span>
          <span className="fl-chip">{station.line}</span>
          <span className="fl-chip">{station.version}</span>
        </div>
        <span className="fl-deploy">
          <PlayCircleIcon size={18} weight="fill" />
          {flow.deploy}
        </span>
      </div>

      <div className="fl-body">
        <div className="fl-canvas">
          <div className="fl-status">
            <span>{flow.undeployed}</span>
          </div>
          <div className="fl-graph">
            <svg className="fl-edges" viewBox="0 0 828 180">
              <defs>
                <marker
                  id="rv-flow-arrow"
                  markerHeight="7"
                  markerUnits="userSpaceOnUse"
                  markerWidth="7"
                  orient="auto"
                  refX="7"
                  refY="3.5"
                >
                  <path className="fl-arrow" d="M0,0 L7,3.5 L0,7 Z" />
                </marker>
              </defs>
              {edges.map((d) => (
                <path
                  className="fl-edge"
                  d={d}
                  key={d}
                  markerEnd="url(#rv-flow-arrow)"
                />
              ))}
            </svg>
            {nodes.map((node) => {
              const NodeIcon = node.icon;
              return (
                <div
                  className="fl-node"
                  data-branch={node.branch ? "" : undefined}
                  data-kind={node.kind}
                  data-order={node.position}
                  key={node.position}
                >
                  {node.hasInput ? <span className="fl-port fl-port-in" /> : null}
                  <div className="fl-node-head">
                    <span className="fl-icon">
                      <NodeIcon size={14} weight="bold" />
                    </span>
                    <span className="fl-label">{node.label}</span>
                  </div>
                  <div className="fl-fact">
                    {node.prefix ? (
                      <span className="fl-fact-prefix">{node.prefix}</span>
                    ) : null}
                    <span
                      className={[
                        node.prefix ? "rv-mono" : "",
                        node.narrowFact ? "fl-fact-wide" : "",
                      ].join(" ").trim() || undefined}
                    >
                      {node.fact}
                    </span>
                    {node.narrowFact ? (
                      <span className="fl-fact-narrow">{node.narrowFact}</span>
                    ) : null}
                  </div>
                  {node.hasOutput ? <span className="fl-port fl-port-out" /> : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="fl-panel">
          <div className="fl-panel-title">{flow.addNode}</div>
          <div className="fl-search">
            <MagnifyingGlassIcon size={15} />
            {flow.search}
          </div>
          {catalog.map((category) => (
            <div key={category.title}>
              <div className="fl-cat">{category.title}</div>
              {category.items.map(({ kind, icon: ItemIcon, label: itemLabel, ...item }) => (
                <div
                  className="fl-item"
                  data-active={"active" in item && item.active ? "" : undefined}
                  data-kind={kind}
                  key={kind}
                >
                  <span className="fl-icon">
                    <ItemIcon size={14} weight="bold" />
                  </span>
                  {itemLabel}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
