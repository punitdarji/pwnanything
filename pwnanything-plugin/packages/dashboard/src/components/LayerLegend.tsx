import { useDashboardStore } from "../store";
import { useI18n } from "../contexts/I18nContext";

// Shared layer color palette — used by LayerLegend, LayerClusterNode, PortalNode, and GraphView
export const LAYER_PALETTE = [
  "#6cbafa", "#6bd7af", "#bd9dff", "#f3bb74", "#f095b7", "#54c9cd", "#9baec3",
].map((label) => ({ bg: label + "1f", border: label + "66", label }));

export function getLayerColor(index: number) {
  return LAYER_PALETTE[index % LAYER_PALETTE.length];
}

export default function LayerLegend() {
  const graph = useDashboardStore((s) => s.graph);
  const navigationLevel = useDashboardStore((s) => s.navigationLevel);
  const activeLayerId = useDashboardStore((s) => s.activeLayerId);
  const { t } = useI18n();

  const layers = graph?.layers ?? [];
  const hasLayers = layers.length > 0;

  if (!hasLayers) return null;

  return (
    <select
      className="max-w-44 rounded-lg bg-elevated px-2 py-1.5 text-xs text-text-secondary"
      aria-label={t.layer.label}
      value={navigationLevel === "overview" ? "" : activeLayerId ?? ""}
      onChange={(event) => {
        const store = useDashboardStore.getState();
        if (event.target.value) store.drillIntoLayer(event.target.value);
        else store.navigateToOverview();
      }}
    >
      <option value="">{layers.length} {t.layer.label}</option>
      {layers.map((layer) => (
        <option key={layer.id} value={layer.id}>
          {layer.name} ({layer.nodeIds.length})
        </option>
      ))}
    </select>
  );
}
