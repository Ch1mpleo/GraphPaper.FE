"use client";

import { useState } from "react";
import { apiFetch, unwrapData } from "@/lib/api/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { formatDate, truncate } from "@/lib/utils";
import type { Document, DocumentListData } from "@/lib/api/types";
import {
  FileText,
  Search,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Calendar,
  Hash,
  RefreshCw,
  Eye,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

function statusBadge(status: string) {
  const s = status.toLowerCase();
  if (s === "completed" || s === "done") return <Badge variant="success">{status}</Badge>;
  if (s === "processing" || s === "pending") return <Badge variant="warning">{status}</Badge>;
  if (s === "failed" || s === "error") return <Badge variant="danger">{status}</Badge>;
  return <Badge variant="default">{status}</Badge>;
}

export default function DocumentsPage() {
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [listData, setListData] = useState<DocumentListData | null>(null);
  const [listLoading, setListLoading] = useState(false);

  const [detailId, setDetailId] = useState("");
  const [detailDoc, setDetailDoc] = useState<Document | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailJson, setDetailJson] = useState("");

  const { toast } = useToast();

  async function loadDocuments(page = pageNumber) {
    setListLoading(true);
    try {
      const result = await apiFetch<DocumentListData>(
        `/api/document?pageNumber=${page}&pageSize=${pageSize}`
      );
      const data = unwrapData(result);
      setListData(data);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to load documents.", "error");
    } finally {
      setListLoading(false);
    }
  }

  async function loadDetail() {
    if (!detailId.trim()) {
      toast("Please enter a Document ID.", "error");
      return;
    }
    setDetailLoading(true);
    setDetailDoc(null);
    setDetailJson("");
    try {
      const result = await apiFetch<Document>(`/api/document/${detailId.trim()}`);
      const data = unwrapData(result);
      setDetailDoc(data);
      setDetailJson(JSON.stringify(result, null, 2));
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to load document.", "error");
    } finally {
      setDetailLoading(false);
    }
  }

  function handlePageChange(newPage: number) {
    setPageNumber(newPage);
    loadDocuments(newPage);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Heading */}
      <div>
        <h1 className="text-xl font-bold text-txt-primary flex items-center gap-2">
          <FileText className="h-5 w-5 text-cyan" />
          Documents
        </h1>
        <p className="text-sm text-txt-muted mt-1">
          Browse and inspect your uploaded research papers.
        </p>
      </div>

      {/* List controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-cyan" />
            My Documents
          </CardTitle>
        </CardHeader>
        <div className="flex flex-wrap gap-3 items-end">
          <div className="w-28">
            <Input
              label="Page"
              type="number"
              min={1}
              value={pageNumber}
              onChange={(e) => setPageNumber(Number(e.target.value))}
            />
          </div>
          <div className="w-28">
            <Input
              label="Page size"
              type="number"
              min={1}
              max={100}
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
            />
          </div>
          <Button
            onClick={() => loadDocuments(pageNumber)}
            loading={listLoading}
            className="flex items-center gap-2 h-9"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Load
          </Button>
        </div>
      </Card>

      {/* Loading skeletons */}
      {listLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* Document list */}
      {!listLoading && listData && (
        <>
          {/* Stats bar */}
          <div className="flex items-center justify-between text-xs font-mono text-txt-faint">
            <span>
              Showing {listData.items?.length ?? 0} of {listData.totalCount ?? 0} documents
            </span>
            {listData.totalPages > 1 && (
              <span>
                Page {listData.pageNumber} / {listData.totalPages}
              </span>
            )}
          </div>

          {/* Grid */}
          {!listData.items || listData.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
              <div className="w-12 h-12 rounded-xl bg-bg-elevated border border-border flex items-center justify-center">
                <FileText className="h-5 w-5 text-txt-faint" />
              </div>
              <p className="text-sm text-txt-muted">No documents found.</p>
              <Link href="/upload">
                <Button variant="outline" size="sm">Upload your first paper</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {listData.items.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-bg-surface border border-border rounded-xl p-4 hover:border-border-bright transition-all group"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-bg-elevated border border-border flex items-center justify-center flex-shrink-0">
                      <FileText className="h-3.5 w-3.5 text-txt-faint group-hover:text-cyan transition-colors" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-txt-primary leading-snug break-words mb-1.5">
                        {truncate(doc.fileName ?? doc.id, 60)}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {statusBadge(doc.status ?? "unknown")}
                      </div>
                      {doc.createdAt && (
                        <div className="flex items-center gap-1 text-[10px] font-mono text-txt-faint">
                          <Calendar className="h-2.5 w-2.5" />
                          {formatDate(doc.createdAt)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3 pt-3 border-t border-border">
                    <button
                      onClick={() => {
                        setDetailId(doc.id);
                        loadDetail();
                      }}
                      className="flex items-center gap-1.5 text-xs text-txt-faint hover:text-cyan transition-colors"
                    >
                      <Eye className="h-3 w-3" />
                      Detail
                    </button>
                    <Link
                      href={`/mindmap?id=${doc.id}`}
                      className="flex items-center gap-1.5 text-xs text-txt-faint hover:text-violet transition-colors ml-auto"
                    >
                      <GitBranch className="h-3 w-3" />
                      View Graph
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {listData.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={listData.pageNumber <= 1}
                onClick={() => handlePageChange(listData.pageNumber - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs font-mono text-txt-faint px-2">
                {listData.pageNumber} / {listData.totalPages}
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={listData.pageNumber >= listData.totalPages}
                onClick={() => handlePageChange(listData.pageNumber + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}

      {/* Detail lookup */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hash className="h-3.5 w-3.5 text-violet" />
            Document Detail
          </CardTitle>
        </CardHeader>
        <div className="flex gap-3 items-end flex-wrap">
          <div className="flex-1 min-w-48">
            <Input
              label="Document ID"
              placeholder="Enter document UUID…"
              value={detailId}
              onChange={(e) => setDetailId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadDetail()}
            />
          </div>
          <Button
            onClick={loadDetail}
            loading={detailLoading}
            variant="secondary"
            className="h-9"
          >
            <Eye className="h-3.5 w-3.5" />
            Fetch
          </Button>
        </div>
      </Card>

      {/* Detail result */}
      {detailLoading && (
        <SkeletonCard />
      )}

      {!detailLoading && detailDoc && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-3.5 w-3.5 text-cyan" />
              {truncate(detailDoc.fileName ?? detailDoc.id, 50)}
            </CardTitle>
            <div className="flex items-center gap-2">
              {statusBadge(detailDoc.status ?? "unknown")}
              <Link href={`/mindmap?id=${detailDoc.id}`}>
                <Button variant="outline" size="sm">
                  <GitBranch className="h-3 w-3" />
                  View Graph
                </Button>
              </Link>
            </div>
          </CardHeader>
          <div className="grid grid-cols-2 gap-3 mb-4 text-xs font-mono">
            <div className="bg-bg-base border border-border rounded-lg p-3">
              <p className="text-txt-faint mb-1">Document ID</p>
              <p className="text-cyan break-all">{detailDoc.id}</p>
            </div>
            <div className="bg-bg-base border border-border rounded-lg p-3">
              <p className="text-txt-faint mb-1">Created</p>
              <p className="text-txt-muted">
                {detailDoc.createdAt ? formatDate(detailDoc.createdAt) : "—"}
              </p>
            </div>
          </div>

          <details className="group">
            <summary className="text-xs font-mono text-txt-faint cursor-pointer flex items-center gap-2 hover:text-txt-muted">
              <AlertCircle className="h-3 w-3" />
              Raw JSON response
            </summary>
            <pre className="mt-2 text-xs font-mono text-txt-muted bg-bg-base border border-border rounded-lg p-4 max-h-64 overflow-auto leading-relaxed">
              {detailJson}
            </pre>
          </details>
        </Card>
      )}
    </div>
  );
}
