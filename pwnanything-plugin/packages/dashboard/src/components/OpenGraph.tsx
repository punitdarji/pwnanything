import { useRef, useState } from "react";
import { validateGraph, type GraphIssue } from "@pwnanything/core/schema";
import { useDashboardStore } from "../store";

export default function OpenGraph({ onLoad }: { onLoad: (issues: GraphIssue[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [local, setLocal] = useState(false);

  async function open(file: File) {
    setBusy(true);
    setError("");
    try {
      const raw = JSON.parse(await file.text());
      const result = validateGraph(raw);
      if (!result.success || !result.data) {
        setError(result.fatal || "Invalid knowledge graph.");
        return;
      }
      // Clear the previous project's tour, selection, domain graph and filters.
      useDashboardStore.setState(useDashboardStore.getInitialState(), true);
      const store = useDashboardStore.getState();
      store.setGraph(result.data);
      if (raw.kind === "knowledge") {
        store.setViewMode("knowledge");
        store.setIsKnowledgeGraph(true);
      }
      onLoad(result.issues);
      setLocal(true);
    } catch {
      setError("Cannot open this file. Select a valid knowledge-graph.json.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-2 shrink-0">
      <input hidden ref={input} type="file" accept=".json,application/json"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void open(file);
        }} />
      {local && <a href={import.meta.env.BASE_URL} className="text-xs text-text-secondary">Reset</a>}
      <button type="button" onClick={() => input.current?.click()} disabled={busy}
        className="bg-accent text-root rounded-lg px-3 py-2 text-xs font-semibold hover:brightness-110">
        {busy ? "Opening…" : "Open graph"}
      </button>
      {error && <button type="button" onClick={() => setError("")}
        className="fixed top-16 left-1/2 -translate-x-1/2 z-50 p-3 rounded-lg bg-elevated border border-red-400 text-text-primary text-sm">
        <span role="alert">{error}</span> ×
      </button>}
    </div>
  );
}
