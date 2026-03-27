"use client";

import { cn } from "@/lib/utils";
import { clearToken, isAuthenticated } from "@/lib/auth/token";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Network,
  Upload,
  FileText,
  GitBranch,
  LogOut,
  LogIn,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

const NAV_ITEMS = [
  {
    href: "/upload",
    label: "Upload",
    icon: Upload,
    description: "Upload & auto-generate graph",
    auth: true,
  },
  {
    href: "/documents",
    label: "Documents",
    icon: FileText,
    description: "Browse your research papers",
    auth: true,
  },
  {
    href: "/mindmap",
    label: "Mindmap",
    icon: GitBranch,
    description: "View knowledge graphs",
    auth: true,
  },
];

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
  }, [pathname]);

  function handleLogout() {
    clearToken();
    setAuthed(false);
    router.push("/auth");
  }

  return (
    <div className="flex min-h-screen bg-bg-base bg-grid items-start">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-screen w-64 flex-shrink-0 flex flex-col",
          "bg-bg-surface border-r border-border",
          "transition-transform duration-300 ease-in-out",
          "lg:translate-x-0 lg:sticky lg:z-auto",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-border flex-shrink-0">
          <div className="relative">
            <div className="w-8 h-8 rounded-lg bg-cyan/10 border border-cyan/30 flex items-center justify-center">
              <Network className="h-4 w-4 text-cyan" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyan animate-pulse" />
          </div>
          <div>
            <span className="text-sm font-bold text-txt-primary tracking-tight">
              Graph<span className="text-cyan">Paper</span>
            </span>
            <p className="text-[10px] text-txt-faint font-mono">GraphRAG Engine</p>
          </div>
          <button
            className="ml-auto lg:hidden text-txt-faint hover:text-txt-muted"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav — grows to fill remaining space */}
        <nav className="flex flex-col gap-1 p-3 flex-1 overflow-y-auto">
          {NAV_ITEMS.map(({ href, label, icon: Icon, description, auth }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            const locked = auth && !authed;
            return (
              <Link
                key={href}
                href={locked ? "/auth" : href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150",
                  active
                    ? "bg-cyan/10 border border-cyan/20 text-txt-primary"
                    : "text-txt-muted hover:bg-bg-elevated hover:text-txt-primary border border-transparent",
                  locked && "opacity-50"
                )}
              >
                <div
                  className={cn(
                    "w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 transition-colors",
                    active ? "bg-cyan/20 text-cyan" : "bg-bg-elevated text-txt-faint group-hover:text-txt-muted"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-medium text-xs leading-none mb-0.5">{label}</span>
                  <span className="text-[10px] text-txt-faint leading-none truncate">{description}</span>
                </div>
                {active && (
                  <ChevronRight className="h-3 w-3 text-cyan ml-auto flex-shrink-0" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer auth — always pinned to bottom */}
        <div className="p-3 border-t border-border flex-shrink-0">
          {authed ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-txt-muted hover:text-danger hover:bg-danger/10 transition-all duration-150 border border-transparent hover:border-danger/20"
            >
              <LogOut className="h-4 w-4" />
              <span className="text-xs font-medium">Sign Out</span>
            </button>
          ) : (
            <Link
              href="/auth"
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-txt-muted hover:text-cyan hover:bg-cyan/10 transition-all duration-150 border border-transparent hover:border-cyan/20"
            >
              <LogIn className="h-4 w-4" />
              <span className="text-xs font-medium">Sign In</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 lg:ml-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3 bg-bg-surface/80 backdrop-blur-md border-b border-border">
          <button
            className="lg:hidden text-txt-muted hover:text-txt-primary p-1.5 rounded-md hover:bg-bg-elevated"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs text-txt-faint min-w-0">
            <Network className="h-3 w-3 text-cyan flex-shrink-0" />
            <span className="text-cyan font-mono">graphpaper</span>
            {pathname !== "/" && (
              <>
                <ChevronRight className="h-3 w-3 flex-shrink-0" />
                <span className="text-txt-muted font-mono truncate">
                  {pathname.replace("/", "")}
                </span>
              </>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border bg-bg-elevated">
              <div
                className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  authed ? "bg-success animate-pulse-slow" : "bg-txt-faint"
                )}
              />
              <span className="text-[10px] font-mono text-txt-faint">
                {authed ? "authenticated" : "guest"}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-5 lg:p-7 animate-fade-in">{children}</main>
      </div>
    </div>
  );
}
