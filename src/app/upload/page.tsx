"use client";

import { useState, useRef } from "react";
import { apiFetch, unwrapData } from "@/lib/api/client";
import { MermaidViewer } from "@/components/graph/MermaidViewer";
import { EntityPanel } from "@/components/graph/EntityPanel";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { sleep } from "@/lib/utils";
import type { MindmapData, EntityData } from "@/lib/api/types";
import {
  Upload,
  FileText,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Network,
  Clock,
  Hash,
} from "lucide-react";
import { cn } from "@/lib/utils";

type UploadStatus =
  | "idle"
  | "uploading"
  | "polling"
  | "done"
  | "error";

export default function UploadPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [mindmapData, setMindmapData] = useState<MindmapData | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<EntityData | null>(null);
  const [rawJson, setRawJson] = useState<string>("");
  const { toast } = useToast();

  function handleFileChange(chosen: File | null) {
    if (!chosen) return;
    const ok =
      chosen.type === "application/pdf" ||
      chosen.name.endsWith(".docx") ||
      chosen.name.endsWith(".pdf");
    if (!ok) {
      toast("Only .pdf and .docx files are supported.", "error");
      return;
    }
    setFile(chosen);
    setStatus("idle");
    setMindmapData(null);
    setDocumentId(null);
  }

  async function waitForMindmap(docId: string) {
    for (let i = 0; i < 60; i++) {
      try {
        setStatusMessage(`Waiting for mindmap generation… (${i + 1}/60)`);
        const payload = await apiFetch<MindmapData>(`/api/document/${docId}/mindmap`);
        const data = unwrapData(payload);
        setRawJson(JSON.stringify(payload, null, 2));
        setMindmapData(data);
        setStatus("done");
        toast("Knowledge graph generated successfully!", "success");
        return;
      } catch {
        if (i === 59) throw new Error("Timeout: mindmap generation took too long.");
        await sleep(3000);
      }
    }
  }

  async function handleUpload() {
    if (!file) {
      toast("Please select a file first.", "error");
      return;
    }

    try {
      setStatus("uploading");
      setStatusMessage("Uploading file…");
      setMindmapData(null);
      setDocumentId(null);
      setRawJson("");

      const formData = new FormData();
      formData.append("file", file);

      const result = await apiFetch<string>("/api/document/upload", {
        method: "POST",
        body: formData,
      });

      const docId = unwrapData(result) as string;
      setDocumentId(docId);
      setRawJson(JSON.stringify(result, null, 2));
      toast(`Document uploaded. ID: ${docId}`, "info");

      setStatus("polling");
      await waitForMindmap(docId);
    } catch (err) {
      setStatus("error");
      const msg = err instanceof Error ? err.message : "Upload failed.";
      setStatusMessage(msg);
      toast(msg, "error");
    }
  }

  const statusConfig = {
    idle: null,
    uploading: { icon: Loader2, label: "Uploading…", color: "text-cyan", spin: true },
    polling: { icon: Loader2, label: statusMessage, color: "text-violet", spin: true },
    done: { icon: CheckCircle2, label: "Knowledge graph ready", color: "text-success", spin: false },
    error: { icon: AlertCircle, label: statusMessage, color: "text-danger", spin: false },
  };

  const sc = statusConfig[status];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-bold text-txt-primary flex items-center gap-2">
          <Upload className="h-5 w-5 text-cyan" />
          Upload Research Paper
        </h1>
        <p className="text-sm text-txt-muted mt-1">
          Upload a PDF or DOCX file to extract a knowledge graph automatically.
        </p>
      </div>

      {/* Upload zone */}
      <Card>
        <div
          className={cn(
            "relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 cursor-pointer",
            dragOver
              ? "border-cyan bg-cyan/5"
              : file
              ? "border-success/40 bg-success/5"
              : "border-border hover:border-border-bright hover:bg-bg-elevated/50"
          )}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFileChange(e.dataTransfer.files[0] ?? null);
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
          />

          {file ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-success/10 border border-success/30 flex items-center justify-center">
                <FileText className="h-5 w-5 text-success" />
              </div>
              <p className="text-sm font-medium text-txt-primary">{file.name}</p>
              <p className="text-xs text-txt-faint">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
              <Badge variant="success">Ready to upload</Badge>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-bg-elevated border border-border flex items-center justify-center mb-1">
                <Upload className="h-5 w-5 text-txt-faint" />
              </div>
              <p className="text-sm font-medium text-txt-muted">
                Drop your file here or <span className="text-cyan">browse</span>
              </p>
              <p className="text-xs text-txt-faint">PDF, DOCX — research papers</p>
            </div>
          )}
        </div>

        {/* Status bar */}
        {sc && (
          <div className={cn("flex items-center gap-2 mt-3 text-xs", sc.color)}>
            <sc.icon className={cn("h-3.5 w-3.5", sc.spin && "animate-spin")} />
            <span className="font-mono">{sc.label}</span>
          </div>
        )}

        {/* Document ID chip */}
        {documentId && (
          <div className="flex items-center gap-2 mt-3 px-3 py-2 rounded-lg bg-bg-elevated border border-border text-xs font-mono">
            <Hash className="h-3 w-3 text-cyan flex-shrink-0" />
            <span className="text-txt-faint">Document ID:</span>
            <span className="text-cyan break-all">{documentId}</span>
          </div>
        )}

        <Button
          onClick={handleUpload}
          disabled={!file || status === "uploading" || status === "polling"}
          loading={status === "uploading" || status === "polling"}
          size="lg"
          className="w-full mt-4"
        >
          <Upload className="h-4 w-4" />
          {status === "uploading"
            ? "Uploading…"
            : status === "polling"
            ? "Processing…"
            : "Upload & Extract Graph"}
        </Button>
      </Card>

      {/* Mindmap result */}
      {mindmapData && (
        <>
          <Card glow>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Network className="h-4 w-4 text-cyan" />
                Knowledge Graph
              </CardTitle>
              <div className="flex items-center gap-2">
                {mindmapData.createdAt && (
                  <div className="flex items-center gap-1 text-xs text-txt-faint font-mono">
                    <Clock className="h-3 w-3" />
                    {new Date(mindmapData.createdAt).toLocaleString()}
                  </div>
                )}
                <Badge variant="cyan">
                  {Object.keys(mindmapData.entityIndex ?? {}).length} entities
                </Badge>
              </div>
            </CardHeader>
            <MermaidViewer
              code={mindmapData.mermaidCode}
              entityIndex={mindmapData.entityIndex}
              onNodeClick={setSelectedEntity}
              className="mt-2"
            />
            {Object.keys(mindmapData.entityIndex ?? {}).length > 0 && (
              <p className="text-xs text-txt-faint font-mono mt-3 text-center">
                Click any node to inspect its entity details
              </p>
            )}
          </Card>

          {/* Raw JSON */}
          <Card>
            <CardHeader>
              <CardTitle>Raw API Response</CardTitle>
            </CardHeader>
            <pre className="text-xs font-mono text-txt-muted bg-bg-base border border-border rounded-lg p-4 max-h-64 overflow-auto leading-relaxed">
              {rawJson}
            </pre>
          </Card>
        </>
      )}

      {/* Entity side panel */}
      <EntityPanel entity={selectedEntity} onClose={() => setSelectedEntity(null)} />
    </div>
  );
}
