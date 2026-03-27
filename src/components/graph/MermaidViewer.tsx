"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
  type MouseEvent as RMouseEvent,
} from "react";
import type { EntityData } from "@/lib/api/types";
import {
  Loader2,
  ZoomIn,
  ZoomOut,
  Expand,
  RefreshCw,
  X,
  Minimize2,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Pan + Zoom canvas ────────────────────────────────────────────────────────

interface PanZoomCanvasProps {
  children: ReactNode;
  className?: string;
  /** initial scale (default 1) */
  initialScale?: number;
  /** exposed handle so parent can read/reset view */
  onReady?: (api: PanZoomApi) => void;
}

export interface PanZoomApi {
  reset: () => void;
  fit: () => void;
  zoom: (delta: number) => void;
  getScale: () => number;
}

function PanZoomCanvas({
  children,
  className,
  initialScale = 1,
  onReady,
}: PanZoomCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  // We keep authoritative values in refs so event-handler closures never go stale.
  const scaleRef = useRef(initialScale);
  const xRef = useRef(0);
  const yRef = useRef(0);

  // Dragging refs
  const draggingRef = useRef(false);
  const dragStartRef = useRef({ mx: 0, my: 0, ox: 0, oy: 0 });
  const hasDraggedRef = useRef(false);

  // Render trigger
  const [, forceRender] = useState(0);
  const tick = useCallback(() => forceRender((n) => n + 1), []);

  function applyView(scale: number, x: number, y: number, animate = false) {
    scaleRef.current = scale;
    xRef.current = x;
    yRef.current = y;
    if (innerRef.current) {
      innerRef.current.style.transition = animate
        ? "transform 0.25s ease"
        : "none";
      innerRef.current.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    }
    tick();
  }

  function reset() {
    applyView(1, 0, 0, true);
  }

  function fit() {
    applyView(initialScale, 0, 0, true);
  }

  function zoom(delta: number) {
    const newScale = Math.min(4, Math.max(0.1, scaleRef.current + delta));
    // Zoom toward center of the canvas
    const wrap = wrapRef.current;
    if (!wrap) { applyView(newScale, xRef.current, yRef.current); return; }
    const cx = wrap.clientWidth / 2;
    const cy = wrap.clientHeight / 2;
    const ratio = newScale / scaleRef.current;
    applyView(
      newScale,
      cx - ratio * (cx - xRef.current),
      cy - ratio * (cy - yRef.current),
    );
  }

  // Expose API to parent
  useEffect(() => {
    onReady?.({ reset, fit, zoom, getScale: () => scaleRef.current });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Set initial transform once mounted
  useEffect(() => {
    if (innerRef.current) {
      innerRef.current.style.transform = `translate(0px, 0px) scale(${initialScale})`;
    }
    scaleRef.current = initialScale;
  }, [initialScale]);

  // ── Wheel: zoom toward cursor ──────────────────────────────────────────────
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    function onWheel(e: WheelEvent) {
      e.preventDefault();
      const rect = el!.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      // Multiplicative zoom — feels much smoother than additive
      const factor = e.deltaY < 0 ? 1.08 : 0.93;
      const newScale = Math.min(4, Math.max(0.1, scaleRef.current * factor));
      const ratio = newScale / scaleRef.current;

      applyView(
        newScale,
        mx - ratio * (mx - xRef.current),
        my - ratio * (my - yRef.current),
      );
    }

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Mouse drag ────────────────────────────────────────────────────────────
  function onMouseDown(e: RMouseEvent<HTMLDivElement>) {
    // Let node clicks pass through (they live on SVG g.node elements)
    if ((e.target as Element).closest("g.node")) return;
    if (e.button !== 0) return;
    draggingRef.current = true;
    hasDraggedRef.current = false;
    dragStartRef.current = {
      mx: e.clientX,
      my: e.clientY,
      ox: xRef.current,
      oy: yRef.current,
    };
    e.preventDefault();
  }

  function onMouseMove(e: RMouseEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.mx;
    const dy = e.clientY - dragStartRef.current.my;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) hasDraggedRef.current = true;
    applyView(
      scaleRef.current,
      dragStartRef.current.ox + dx,
      dragStartRef.current.oy + dy,
    );
  }

  function onMouseUp() {
    draggingRef.current = false;
  }

  function onMouseLeave() {
    draggingRef.current = false;
  }

  // ── Suppress click after drag ─────────────────────────────────────────────
  function onClickCapture(e: RMouseEvent<HTMLDivElement>) {
    if (hasDraggedRef.current) {
      e.stopPropagation();
      hasDraggedRef.current = false;
    }
  }

  return (
    <div
      ref={wrapRef}
      className={cn(
        "overflow-hidden select-none",
        draggingRef.current ? "cursor-grabbing" : "cursor-grab",
        className,
      )}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
      onClickCapture={onClickCapture}
    >
      <div
        ref={innerRef}
        style={{ transformOrigin: "0 0" }}
      >
        {children}
      </div>
    </div>
  );
}

// ─── Toolbar ─────────────────────────────────────────────────────────────────

function ViewerToolbar({
  scale,
  onZoomIn,
  onZoomOut,
  extra,
}: {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  extra?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-1 bg-bg-elevated/90 backdrop-blur-sm border border-border rounded-lg p-1">
      <button
        onClick={onZoomOut}
        className="p-1.5 text-txt-faint hover:text-txt-primary rounded transition-colors"
        title="Zoom out  (scroll ↓)"
      >
        <ZoomOut className="h-3.5 w-3.5" />
      </button>
      <span className="text-xs font-mono text-txt-faint px-1 min-w-[40px] text-center select-none">
        {Math.round(scale * 100)}%
      </span>
      <button
        onClick={onZoomIn}
        className="p-1.5 text-txt-faint hover:text-txt-primary rounded transition-colors"
        title="Zoom in  (scroll ↑)"
      >
        <ZoomIn className="h-3.5 w-3.5" />
      </button>
      <div className="w-px h-4 bg-border mx-0.5" />
      {extra}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface MermaidViewerProps {
  code: string;
  entityIndex?: Record<string, EntityData>;
  onNodeClick?: (entity: EntityData) => void;
  className?: string;
}

export function MermaidViewer({
  code,
  entityIndex = {},
  onNodeClick,
  className,
}: MermaidViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const svgHtmlRef = useRef<string>("");

  const [status, setStatus] = useState<"idle" | "rendering" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [fullscreen, setFullscreen] = useState(false);

  // Pan+zoom APIs (one per canvas instance)
  const inlineApiRef = useRef<PanZoomApi | null>(null);
  const fsApiRef = useRef<PanZoomApi | null>(null);

  // Mirror scale for toolbar display only
  const [inlineScale, setInlineScale] = useState(1);
  const [fsScale, setFsScale] = useState(0.9);

  // ── Render Mermaid ─────────────────────────────────────────────────────────
  const renderGraph = useCallback(async () => {
    if (!mountRef.current) return;
    setStatus("rendering");
    setErrorMsg("");

    try {
      const mermaid = (await import("mermaid")).default;
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "loose",
        theme: "base",
        themeVariables: {
          background: "#070A12",
          mainBkg: "#111A33",
          nodeBorder: "#2D3F6E",
          clusterBkg: "#0B1020",
          clusterBorder: "#1E2A4A",
          textColor: "#EAF0FF",
          nodeTextColor: "#EAF0FF",
          labelTextColor: "#A9B4D0",
          edgeLabelBackground: "#0B1020",
          lineColor: "#2D3F6E",
          titleColor: "#EAF0FF",
          primaryColor: "#111A33",
          primaryBorderColor: "#22D3EE",
          primaryTextColor: "#EAF0FF",
          secondaryColor: "#1A1440",
          secondaryBorderColor: "#A78BFA",
          secondaryTextColor: "#EAF0FF",
          tertiaryColor: "#131E0F",
          tertiaryBorderColor: "#A3E635",
          tertiaryTextColor: "#EAF0FF",
          critBorderColor: "#FB7185",
          critBkgColor: "#250A10",
          doneTaskBorderColor: "#34D399",
          doneTaskBkgColor: "#0B1F16",
          fontFamily: "JetBrains Mono, Fira Code, monospace",
          fontSize: "13px",
        },
      });

      const el = mountRef.current;
      el.innerHTML = "";

      const id = `mermaid-${Date.now()}`;
      const { svg } = await mermaid.render(id, code);
      el.innerHTML = svg;

      const svgEl = el.querySelector("svg");
      if (svgEl) {
        // Remove fixed pixel dimensions so the SVG scales via its viewBox (vector-crisp at any zoom)
        svgEl.removeAttribute("width");
        svgEl.removeAttribute("height");
        svgEl.style.width = "100%";
        svgEl.style.height = "auto";
        svgEl.style.maxWidth = "none";

        if (onNodeClick && Object.keys(entityIndex).length > 0) {
          svgEl.querySelectorAll("g.node").forEach((g) => {
            const rawId = (g.id ?? "")
              .replace(/^flowchart-/, "")
              .replace(/^mindmap-/, "")
              .replace(/-\d+$/, "");
            const entity = entityIndex[rawId];
            if (!entity) return;
            (g as SVGElement).style.cursor = "pointer";
            g.addEventListener("click", () => onNodeClick(entity));
          });
        }
      }

      svgHtmlRef.current = el.innerHTML;
      // Reset inline view on new render
      inlineApiRef.current?.reset();
      setInlineScale(1);
      setStatus("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Render failed");
      setStatus("error");
    }
  }, [code, entityIndex, onNodeClick]);

  useEffect(() => {
    if (!code) return;
    renderGraph();
  }, [renderGraph]);

  // ── ESC closes fullscreen ──────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  function openFullscreen() {
    setFsScale(0.9);
    setFullscreen(true);
  }

  return (
    <>
      {/* ── Inline viewer ── */}
      <div className={cn("relative", className)}>
        {/* Toolbar */}
        <div className="absolute top-3 right-3 z-10">
          <ViewerToolbar
            scale={inlineScale}
            onZoomIn={() => {
              inlineApiRef.current?.zoom(0.15);
              setInlineScale(inlineApiRef.current?.getScale() ?? inlineScale);
            }}
            onZoomOut={() => {
              inlineApiRef.current?.zoom(-0.15);
              setInlineScale(inlineApiRef.current?.getScale() ?? inlineScale);
            }}
            extra={
              <>
                <button
                  onClick={() => {
                    inlineApiRef.current?.reset();
                    setInlineScale(1);
                  }}
                  className="p-1.5 text-txt-faint hover:text-txt-primary rounded transition-colors"
                  title="Reset view"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={openFullscreen}
                  className="p-1.5 text-txt-faint hover:text-cyan rounded transition-colors"
                  title="Fullscreen"
                >
                  <Expand className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={renderGraph}
                  className="p-1.5 text-txt-faint hover:text-cyan rounded transition-colors"
                  title="Re-render"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </>
            }
          />
        </div>

        {/* Canvas */}
        <div className="rounded-lg bg-bg-base border border-border min-h-[360px] overflow-hidden">
          {status === "rendering" && (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
              <Loader2 className="h-6 w-6 text-cyan animate-spin" />
              <p className="text-xs font-mono text-txt-faint">Rendering graph&hellip;</p>
            </div>
          )}
          {status === "error" && (
            <div className="flex flex-col items-center justify-center h-64 gap-3 px-6 text-center">
              <div className="w-10 h-10 rounded-full bg-danger/10 border border-danger/30 flex items-center justify-center">
                <span className="text-danger text-lg">!</span>
              </div>
              <p className="text-xs text-danger font-mono">{errorMsg}</p>
            </div>
          )}
          {status === "idle" && !code && (
            <div className="flex items-center justify-center h-64">
              <p className="text-xs text-txt-faint font-mono">No graph data</p>
            </div>
          )}

          {/* PanZoom wraps the SVG mount point */}
          <PanZoomCanvas
            className={cn("min-h-[360px]", status !== "done" && "hidden")}
            initialScale={1}
            onReady={(api) => {
              inlineApiRef.current = api;
            }}
          >
            <div ref={mountRef} className="mermaid-container p-4" />
          </PanZoomCanvas>
        </div>

        {status === "done" && (
          <p className="text-[10px] font-mono text-txt-faint mt-1.5 text-right pr-1">
            Scroll to zoom &bull; drag to pan &bull;{" "}
            <button
              onClick={openFullscreen}
              className="hover:text-cyan underline underline-offset-2"
            >
              expand
            </button>
          </p>
        )}
      </div>

      {/* ── Fullscreen dialog ── */}
      {fullscreen && (
        <div className="fixed inset-0 z-[200] flex flex-col bg-bg-base animate-fade-in">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-bg-surface flex-shrink-0">
            <div className="flex items-center gap-2 text-xs font-mono text-txt-muted">
              <Expand className="h-3.5 w-3.5 text-cyan" />
              <span>Knowledge Graph — Fullscreen</span>
            </div>
            <div className="flex items-center gap-2">
              <ViewerToolbar
                scale={fsScale}
                onZoomIn={() => {
                  fsApiRef.current?.zoom(0.15);
                  setFsScale(fsApiRef.current?.getScale() ?? fsScale);
                }}
                onZoomOut={() => {
                  fsApiRef.current?.zoom(-0.15);
                  setFsScale(fsApiRef.current?.getScale() ?? fsScale);
                }}
                extra={
                  <button
                    onClick={() => {
                      fsApiRef.current?.fit();
                      setFsScale(0.9);
                    }}
                    className="p-1.5 text-txt-faint hover:text-cyan rounded transition-colors"
                    title="Fit to view"
                  >
                    <Minimize2 className="h-3.5 w-3.5" />
                  </button>
                }
              />
              <button
                onClick={() => setFullscreen(false)}
                className="ml-1 p-1.5 text-txt-faint hover:text-txt-primary hover:bg-bg-elevated rounded transition-colors"
                title="Close (Esc)"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Full-size pan+zoom canvas */}
          <PanZoomCanvas
            className="flex-1 bg-grid"
            initialScale={0.9}
            onReady={(api) => {
              fsApiRef.current = api;
            }}
          >
            <div
              className="mermaid-container p-8"
              dangerouslySetInnerHTML={{ __html: svgHtmlRef.current }}
            />
          </PanZoomCanvas>

          <div className="px-5 py-2 border-t border-border bg-bg-surface flex-shrink-0">
            <p className="text-[10px] font-mono text-txt-faint text-center">
              Scroll to zoom toward cursor &bull; drag to pan &bull; press{" "}
              <kbd className="px-1 py-0.5 bg-bg-elevated border border-border rounded text-[9px]">
                ESC
              </kbd>{" "}
              to close
            </p>
          </div>
        </div>
      )}
    </>
  );
}
