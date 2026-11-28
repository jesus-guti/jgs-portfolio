import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  CameraIcon,
  DatabaseIcon,
  DotsThreeVerticalIcon,
  EyeIcon,
  FolderIcon,
  GitMergeIcon,
  LightbulbIcon,
  LightningIcon,
  MagnifyingGlassIcon,
  PlayCircleIcon,
  PlayIcon,
  ScanIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { useId, type JSX } from "react";

import { flowModel, flowTimings, station, type RelyMockCopy } from "./data";
import "./rely-v2-mock.css";

type RecipeFlowMockProperties = {
  readonly copy: RelyMockCopy;
  readonly label: string;
};

type NodeKey = keyof typeof flowTimings;

type FlowNode = {
  readonly key: NodeKey;
  readonly kind: string;
  readonly icon: Icon;
  readonly label: string;
  readonly prefix?: string;
  readonly fact: string;
  /** Replaces the fact line in the narrow chain, where the branch needs naming. */
  readonly narrowFact?: string;
  readonly hasInput: boolean;
  readonly hasOutput: boolean;
  /** The edge that arrives at this node, by order of the run. */
  readonly edge?: string;
  readonly branch?: boolean;
};

/**
 * Edges on the 1080×316 stage (nodes 160×104, 60 apart, ports at mid-height).
 * Straight runs or smooth steps with rounded corners, as getSmoothStepPath
 * draws them; each ends at the edge of the 16-unit input port.
 */
const stageEdges = [
  { id: "e0", d: "M200 140 H250" },
  { id: "e1", d: "M420 140 H440 Q450 140 450 130 V78 Q450 68 460 68 H470" },
  { id: "e2", d: "M420 140 H440 Q450 140 450 150 V218 Q450 228 460 228 H470" },
  { id: "e3", d: "M640 68 H690" },
  { id: "e4", d: "M860 68 H910" },
];

/**
 * Narrow chain connectors, drawn above each node (44px gap, 100px nodes).
 * They leave the output port under the previous node (y = 10) and end at the
 * input port: on top of trunk nodes, on the left side of the branch.
 */
const narrowWires: Record<string, { readonly d: string; readonly height: number; readonly width: number }> = {
  straight: { d: "M6 10 V31", height: 44, width: 12 },
  trunk: { d: "M6 10 V175", height: 188, width: 12 },
  elbow: { d: "M6 10 V82 Q6 94 18 94 H19", height: 96, width: 32 },
};

// One idea: a recipe is a no-code flow; a run lights it up node by node, as on the station.
export function RecipeFlowMock({
  copy,
  label,
}: RecipeFlowMockProperties): JSX.Element {
  const { flow } = copy;
  const markerId = useId().replace(/:/g, "");
  const idleArrow = `${markerId}-idle`;
  const liveArrow = `${markerId}-live`;

  // DOM order is the narrow reading order; the wide stage positions by `data-node`.
  const nodes: FlowNode[] = [
    {
      key: "trigger",
      kind: "inject",
      icon: LightningIcon,
      label: flow.nodes.trigger,
      fact: flow.facts.trigger,
      hasInput: false,
      hasOutput: true,
    },
    {
      key: "images",
      kind: "folder",
      icon: FolderIcon,
      label: flow.nodes.images,
      fact: flow.facts.images,
      hasInput: true,
      hasOutput: true,
      edge: "e0",
    },
    {
      key: "live",
      kind: "preview",
      icon: EyeIcon,
      label: flow.nodes.live,
      fact: flow.facts.live,
      narrowFact: flow.facts.liveBranch,
      hasInput: true,
      hasOutput: false,
      edge: "e2",
      branch: true,
    },
    {
      key: "detector",
      kind: "detector",
      icon: ScanIcon,
      label: flow.nodes.detector,
      prefix: flow.facts.detector,
      fact: flowModel,
      hasInput: true,
      hasOutput: true,
      edge: "e1",
    },
    {
      key: "evaluation",
      kind: "condition",
      icon: GitMergeIcon,
      label: flow.nodes.evaluation,
      prefix: flow.facts.evaluation,
      fact: flow.facts.evaluationRule,
      hasInput: true,
      hasOutput: true,
      edge: "e3",
    },
    {
      key: "result",
      kind: "sink",
      icon: DatabaseIcon,
      label: flow.nodes.result,
      fact: flow.facts.result,
      hasInput: true,
      hasOutput: false,
      edge: "e4",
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

  function narrowWire(node: FlowNode): JSX.Element | null {
    if (node.edge === undefined) {
      return null;
    }
    const shape =
      node.branch === true ? "elbow" : node.key === "detector" ? "trunk" : "straight";
    const wire = narrowWires[shape];
    return (
      <svg
        aria-hidden="true"
        className="fl-wire"
        data-edge={node.edge}
        data-shape={shape}
        height={wire.height}
        viewBox={`0 0 ${wire.width} ${wire.height}`}
        width={wire.width}
      >
        <path className="fl-edge" d={wire.d} markerEnd={`url(#${idleArrow})`} />
        <path className="fl-edge-live" d={wire.d} markerEnd={`url(#${liveArrow})`} />
      </svg>
    );
  }

  return (
    <div aria-label={label} className="mock-rely-v2" role="img">
      <svg aria-hidden="true" className="fl-defs" height="0" width="0">
        <defs>
          {/* station-recipe-flow-edge: closed arrow, 7×7 in stroke units */}
          <marker
            id={idleArrow}
            markerHeight="7"
            markerUnits="strokeWidth"
            markerWidth="7"
            orient="auto"
            refX="6"
            refY="4"
            viewBox="0 0 8 8"
          >
            <path className="fl-arrow" d="M0.75,1 L6.75,4 L0.75,7 Z" />
          </marker>
          <marker
            id={liveArrow}
            markerHeight="7"
            markerUnits="strokeWidth"
            markerWidth="7"
            orient="auto"
            refX="6"
            refY="4"
            viewBox="0 0 8 8"
          >
            <path className="fl-arrow-live" d="M0.75,1 L6.75,4 L0.75,7 Z" />
          </marker>
        </defs>
      </svg>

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
          <div className="fl-toolbar fl-toolbar-top">
            <span className="fl-badge">{flow.undeployed}</span>
          </div>

          <div className="fl-graph">
            <svg aria-hidden="true" className="fl-edges" viewBox="0 0 1080 316">
              {stageEdges.map((edge) => (
                <g data-edge={edge.id} key={edge.id}>
                  <path className="fl-edge" d={edge.d} markerEnd={`url(#${idleArrow})`} />
                  <path className="fl-edge-live" d={edge.d} markerEnd={`url(#${liveArrow})`} />
                </g>
              ))}
            </svg>
            {nodes.map((node) => {
              const NodeIcon = node.icon;
              return (
                <div
                  className="fl-node"
                  data-branch={node.branch ? "" : undefined}
                  data-kind={node.kind}
                  data-node={node.key}
                  key={node.key}
                >
                  {narrowWire(node)}
                  {node.key === "trigger" ? (
                    <span className="fl-play">
                      <PlayIcon size={20} weight="fill" />
                    </span>
                  ) : null}
                  {node.hasInput ? <span className="fl-port fl-port-in" /> : null}
                  <div className="fl-surface">
                    <span className="fl-ring" />
                    <div className="fl-main">
                      <span className="fl-icon">
                        <NodeIcon weight="bold" />
                      </span>
                      <span className="fl-label">{node.label}</span>
                    </div>
                    <div className="fl-fact">
                      <span className="fl-fact-text">
                        {node.prefix ? (
                          <span className="fl-fact-prefix">{node.prefix} </span>
                        ) : null}
                        <span
                          className={[
                            node.key === "detector" ? "rv-mono" : "",
                            node.narrowFact ? "fl-fact-wide" : "",
                          ].join(" ").trim() || undefined}
                        >
                          {node.fact}
                        </span>
                        {node.narrowFact ? (
                          <span className="fl-fact-narrow">{node.narrowFact}</span>
                        ) : null}
                      </span>
                      {/* recipe-flow-node-status-pill: running (info) → ready (success) */}
                      <span className="fl-pills">
                        <span className="fl-pill fl-pill-running">
                          <span className="fl-pill-dot" />
                          {flow.status.running}
                        </span>
                        <span className="fl-pill fl-pill-ready">
                          <span className="fl-pill-dot" />
                          {flow.status.ready}
                          <span className="fl-pill-ms">
                            {" · "}
                            <span className="rv-mono">{flowTimings[node.key]} ms</span>
                          </span>
                        </span>
                      </span>
                    </div>
                  </div>
                  {node.hasOutput ? <span className="fl-port fl-port-out" /> : null}
                </div>
              );
            })}
          </div>

          <div className="fl-toolbar fl-toolbar-bottom">
            <span className="fl-tool"><SquaresFourIcon size={16} weight="bold" /></span>
            <span className="fl-tool"><ArrowCounterClockwiseIcon size={16} weight="bold" /></span>
            <span className="fl-tool"><DotsThreeVerticalIcon size={16} weight="bold" /></span>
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
                    <ItemIcon size={16} weight="bold" />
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
