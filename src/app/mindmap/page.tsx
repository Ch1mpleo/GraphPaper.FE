"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { apiFetch, unwrapData } from "@/lib/api/client";
import { MermaidViewer } from "@/components/graph/MermaidViewer";
import { EntityPanel } from "@/components/graph/EntityPanel";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { MindmapData, EntityData } from "@/lib/api/types";
import {
  GitBranch,
  RefreshCw,
  Hash,
  Network,
  Clock,
  Download,
  AlertCircle,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

function MindmapInner() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("id") ?? "";

  const [documentId, setDocumentId] = useState(initialId);
  const [mindmapData, setMindmapData] = useState<MindmapData | null>(null);
  const [loading, setLoading] = useState(false);
  const [regenLoading, setRegenLoading] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<EntityData | null>(null);
  const [rawJson, setRawJson] = useState("");

  const { toast } = useToast();

  // Auto-load if id provided in URL
  useEffect(() => {
    if (initialId) {
      loadMindmap(initialId, "GET");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId]);

  async function loadMindmap(docId: string, method: "GET" | "POST") {
    const id = docId.trim();
    if (!id) {
      toast("Please enter a Document ID.", "error");
      return;
    }

    if (method === "GET") setLoading(true);
    else setRegenLoading(true);

    try {
      const route =
        method === "POST"
          ? `/api/document/${id}/mindmap/regenerate`
          : `/api/document/${id}/mindmap`;

      const payload = await apiFetch<MindmapData>(route, { method });
      const data = unwrapData(payload);
      setMindmapData(data);
      setRawJson(JSON.stringify(payload, null, 2));
      toast(
        method === "POST"
          ? "Mindmap regenerated successfully."
          : "Mindmap loaded.",
        "success"
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to load mindmap.", "error");
    } finally {
      setLoading(false);
      setRegenLoading(false);
    }
  }

  function downloadSvg() {
    const svg = document.querySelector(".mermaid-container svg");
    if (!svg) return;
    const blob = new Blob([svg.outerHTML], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mindmap-${documentId}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const entityCount = Object.keys(mindmapData?.entityIndex ?? {}).length;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Heading */}
      <div>
        <h1 className="text-xl font-bold text-txt-primary flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-cyan" />
          Knowledge Graph Viewer
        </h1>
        <p className="text-sm text-txt-muted mt-1">
          View and explore the Mermaid knowledge graph for any document.
        </p>
      </div>

      {/* Controls */}
      <Card>
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-48">
            <Input
              label="Document ID"
              placeholder="Enter document UUID…"
              value={documentId}
              onChange={(e) => setDocumentId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadMindmap(documentId, "GET")}
            />
          </div>
          <Button
            onClick={() => loadMindmap(documentId, "GET")}
            loading={loading}
            className="h-9"
          >
            <GitBranch className="h-3.5 w-3.5" />
            Load Graph
          </Button>
          <Button
            onClick={() => loadMindmap(documentId, "POST")}
            loading={regenLoading}
            variant="secondary"
            className="h-9"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Regenerate
          </Button>
        </div>
      </Card>

      {/* Mindmap */}
      {mindmapData && (
        <>
          <Card glow>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Network className="h-4 w-4 text-cyan" />
                Knowledge Graph
              </CardTitle>
              <div className="flex items-center gap-2 flex-wrap">
                {mindmapData.createdAt && (
                  <div className="flex items-center gap-1 text-xs text-txt-faint font-mono">
                    <Clock className="h-3 w-3" />
                    {formatDate(mindmapData.createdAt)}
                  </div>
                )}
                {entityCount > 0 && (
                  <Badge variant="cyan">{entityCount} entities</Badge>
                )}
                <button
                  onClick={downloadSvg}
                  className="flex items-center gap-1 text-xs text-txt-faint hover:text-cyan transition-colors ml-auto"
                >
                  <Download className="h-3 w-3" />
                  SVG
                </button>
              </div>
            </CardHeader>

            <MermaidViewer
              code={mindmapData.mermaidCode}
              entityIndex={mindmapData.entityIndex}
              onNodeClick={setSelectedEntity}
              className="mt-2"
            />

            {entityCount > 0 && (
              <p className="text-xs text-txt-faint font-mono mt-3 text-center">
                Click any node to inspect entity details &bull; Use zoom controls to navigate
              </p>
            )}
          </Card>

          {/* Entity index table */}
          {entityCount > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hash className="h-3.5 w-3.5 text-violet" />
                  Entity Index
                </CardTitle>
                <Badge variant="violet">{entityCount} total</Badge>
              </CardHeader>
              <div className="max-h-64 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-bg-surface">
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-3 text-txt-faint font-mono uppercase tracking-wider">Name</th>
                      <th className="text-left py-2 px-3 text-txt-faint font-mono uppercase tracking-wider">Type</th>
                      <th className="text-left py-2 px-3 text-txt-faint font-mono uppercase tracking-wider hidden md:table-cell">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(mindmapData.entityIndex).map(([key, entity]) => (
                      <tr
                        key={key}
                        className="border-b border-border/50 hover:bg-bg-elevated cursor-pointer transition-colors"
                        onClick={() => setSelectedEntity(entity)}
                      >
                        <td className="py-2 px-3 text-txt-primary font-medium">{entity.name}</td>
                        <td className="py-2 px-3">
                          <Badge variant="default" className="text-[10px]">{entity.entityType}</Badge>
                        </td>
                        <td className="py-2 px-3 text-txt-faint hidden md:table-cell max-w-xs truncate">
                          {entity.description ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* Raw response */}
          <Card>
            <details>
              <summary className="text-xs font-mono text-txt-faint cursor-pointer flex items-center gap-2 hover:text-txt-muted">
                <AlertCircle className="h-3 w-3" />
                Raw API Response
              </summary>
              <pre className="mt-2 text-xs font-mono text-txt-muted bg-bg-base border border-border rounded-lg p-4 max-h-64 overflow-auto leading-relaxed">
                {rawJson}
              </pre>
            </details>
          </Card>
        </>
      )}

      {/* Entity side panel */}
      <EntityPanel entity={selectedEntity} onClose={() => setSelectedEntity(null)} />
    </div>
  );
}

export default function MindmapPage() {
  return (
    <Suspense>
      <MindmapInner />
    </Suspense>
  );
}
