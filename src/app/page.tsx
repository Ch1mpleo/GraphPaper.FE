import Link from "next/link";
import { Network, Upload, FileText, GitBranch, ArrowRight, Cpu, Database, Zap } from "lucide-react";

export default function HomePage() {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Hero */}
      <div className="relative py-12 mb-8">
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-48 bg-cyan/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-cyan/20 bg-cyan/5 text-xs font-mono text-cyan mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
            GraphRAG Engine · Knowledge Extraction
          </div>

          <h1 className="text-4xl lg:text-5xl font-bold mb-4 leading-tight">
            <span className="text-txt-primary">Graph</span>
            <span className="text-cyan">Paper</span>
          </h1>
          <p className="text-txt-muted text-base lg:text-lg max-w-xl mx-auto leading-relaxed mb-8">
            Extract structured knowledge from research papers into a high-performance
            knowledge graph. Visualize complex relationships through interactive Mermaid diagrams.
          </p>

          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link
              href="/upload"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan text-bg-base text-sm font-semibold hover:bg-cyan-bright transition-all shadow-glow hover:shadow-[0_0_24px_rgba(34,211,238,0.5)]"
            >
              <Upload className="h-4 w-4" />
              Upload Paper
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border text-txt-muted text-sm font-medium hover:border-border-bright hover:text-txt-primary hover:bg-bg-elevated transition-all"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>

      {/* Feature grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {[
          {
            icon: Upload,
            title: "Upload & Extract",
            description: "Upload PDF or DOCX research papers. The engine automatically extracts entities and relationships.",
            accent: "cyan",
            href: "/upload",
          },
          {
            icon: GitBranch,
            title: "Knowledge Graphs",
            description: "View interactive Mermaid mindmaps of extracted knowledge. Click nodes to explore entities.",
            accent: "violet",
            href: "/mindmap",
          },
          {
            icon: FileText,
            title: "Document Library",
            description: "Browse all uploaded research papers and access their structured graph data.",
            accent: "lime",
            href: "/documents",
          },
        ].map(({ icon: Icon, title, description, accent, href }) => (
          <Link
            key={title}
            href={href}
            className="group bg-bg-surface border border-border rounded-xl p-5 hover:border-border-bright transition-all hover:shadow-card"
          >
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3
                ${accent === "cyan" ? "bg-cyan/10 border border-cyan/20" : ""}
                ${accent === "violet" ? "bg-violet/10 border border-violet/20" : ""}
                ${accent === "lime" ? "bg-lime/10 border border-lime/20" : ""}
              `}
            >
              <Icon
                className={`h-4 w-4
                  ${accent === "cyan" ? "text-cyan" : ""}
                  ${accent === "violet" ? "text-violet" : ""}
                  ${accent === "lime" ? "text-lime" : ""}
                `}
              />
            </div>
            <h3 className="text-sm font-semibold text-txt-primary mb-1.5 group-hover:text-cyan transition-colors">
              {title}
            </h3>
            <p className="text-xs text-txt-muted leading-relaxed">{description}</p>
          </Link>
        ))}
      </div>

      {/* Tech badges */}
      <div className="bg-bg-surface border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Cpu className="h-4 w-4 text-cyan" />
          <span className="text-xs font-mono text-txt-faint uppercase tracking-wider">Technology Stack</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: ".NET GraphRAG", icon: Cpu, color: "cyan" },
            { label: "PostgreSQL Graph", icon: Database, color: "violet" },
            { label: "Mermaid Diagrams", icon: Network, color: "lime" },
            { label: "Next.js 15", icon: Zap, color: "cyan" },
          ].map(({ label, icon: Icon, color }) => (
            <div
              key={label}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono
                ${color === "cyan" ? "bg-cyan/5 border-cyan/20 text-cyan" : ""}
                ${color === "violet" ? "bg-violet/5 border-violet/20 text-violet" : ""}
                ${color === "lime" ? "bg-lime/5 border-lime/20 text-lime" : ""}
              `}
            >
              <Icon className="h-3 w-3" />
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
