"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, unwrapData } from "@/lib/api/client";
import { setToken } from "@/lib/auth/token";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import type { AuthData } from "@/lib/api/types";
import { Network, KeyRound, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "login" | "register";

export default function AuthPage() {
  const [tab, setTab] = useState<Tab>("login");
  const { toast } = useToast();
  const router = useRouter();

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Register state
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const result = await apiFetch<AuthData>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = unwrapData(result);
      if (!data?.accessToken) throw new Error("Access token not found in response.");
      setToken(data.accessToken);
      toast("Login successful. Welcome back!", "success");
      router.push("/upload");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Login failed.", "error");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setRegLoading(true);
    try {
      await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ username: regUsername, email: regEmail, password: regPassword }),
      });
      toast("Registration successful! You can now sign in.", "success");
      setTab("login");
      setLoginEmail(regEmail);
      setRegUsername("");
      setRegEmail("");
      setRegPassword("");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Registration failed.", "error");
    } finally {
      setRegLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-cyan/10 border border-cyan/30 mb-4">
          <Network className="h-6 w-6 text-cyan" />
        </div>
        <h1 className="text-2xl font-bold text-txt-primary">
          Graph<span className="text-cyan">Paper</span>
        </h1>
        <p className="text-sm text-txt-muted mt-1">
          Sign in to access your knowledge graphs
        </p>
      </div>

      {/* Tab switcher */}
      <div className="flex rounded-lg border border-border bg-bg-surface p-1 mb-6 gap-1">
        {(["login", "register"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all duration-150",
              tab === t
                ? "bg-cyan/10 text-cyan border border-cyan/20 shadow-glow"
                : "text-txt-muted hover:text-txt-primary"
            )}
          >
            {t === "login" ? (
              <KeyRound className="h-3.5 w-3.5" />
            ) : (
              <UserPlus className="h-3.5 w-3.5" />
            )}
            {t === "login" ? "Sign In" : "Register"}
          </button>
        ))}
      </div>

      {/* Login form */}
      {tab === "login" && (
        <Card>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <Button type="submit" loading={loginLoading} size="lg" className="w-full mt-1">
              Sign In
            </Button>
          </form>
          <p className="text-center text-xs text-txt-faint mt-4">
            Don&apos;t have an account?{" "}
            <button
              onClick={() => setTab("register")}
              className="text-cyan hover:underline"
            >
              Create one
            </button>
          </p>
        </Card>
      )}

      {/* Register form */}
      {tab === "register" && (
        <Card>
          <form onSubmit={handleRegister} className="flex flex-col gap-4">
            <Input
              label="Username"
              placeholder="johndoe"
              value={regUsername}
              onChange={(e) => setRegUsername(e.target.value)}
              required
              autoComplete="username"
            />
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={regPassword}
              onChange={(e) => setRegPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
            <Button type="submit" loading={regLoading} size="lg" className="w-full mt-1">
              Create Account
            </Button>
          </form>
          <p className="text-center text-xs text-txt-faint mt-4">
            Already have an account?{" "}
            <button
              onClick={() => setTab("login")}
              className="text-cyan hover:underline"
            >
              Sign in
            </button>
          </p>
        </Card>
      )}
    </div>
  );
}
