import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import type { NodeProps, Node } from "@xyflow/react";
import { getLayerColor } from "./LayerLegend";

const complexityColors: Record<string, string> = {
  simple: "text-node-function",
  moderate: "text-accent-dim",
  complex: "text-[#c97070]",
};

export interface LayerClusterData extends Record<string, unknown> {
  layerId: string;
  layerName: string;
  layerDescription: string;
  fileCount: number;
  aggregateComplexity: string;
  layerColorIndex: number;
  searchMatchCount?: number;
  onDrillIn: (layerId: string) => void;
}

export type LayerClusterFlowNode = Node<LayerClusterData, "layer-cluster">;

function LayerClusterNode({
  data,
}: NodeProps<LayerClusterFlowNode>) {
  const color = getLayerColor(data.layerColorIndex);
  const complexityColor =
    complexityColors[data.aggregateComplexity] ?? complexityColors.simple;

  return (
    <div
      className="relative rounded-xl bg-elevated border border-border-medium overflow-hidden cursor-pointer transition-all duration-200 hover:border-accent/40 hover:shadow-lg group"
      style={{
        width: 320,
        height: 108,
        boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
      }}
      role="button"
      tabIndex={0}
      title={data.layerDescription}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          data.onDrillIn(data.layerId);
        }
      }}
      onClick={(event) => {
        event.stopPropagation();
        data.onDrillIn(data.layerId);
      }}
    >
      {/* Left color bar */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl"
        style={{ backgroundColor: color.label }}
      />

      <Handle
        type="target"
        position={Position.Top}
        className="!bg-text-muted !w-2 !h-2"
      />

      <div className="px-5 py-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span style={{ color: color.label }}>LAYER {String(data.layerColorIndex + 1).padStart(2, "0")}</span>
          <span className={complexityColor}>{data.aggregateComplexity}</span>
        </div>
        <div className="truncate text-lg font-heading text-text-primary my-1">{data.layerName}</div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-secondary">{data.fileCount} file{data.fileCount !== 1 ? "s" : ""}</span>
          {data.searchMatchCount ? <span className="text-accent">{data.searchMatchCount} match{data.searchMatchCount !== 1 ? "es" : ""}</span> : null}
          <span className="text-accent" aria-hidden="true">↗</span>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-text-muted !w-2 !h-2"
      />
    </div>
  );
}

export default memo(LayerClusterNode);
