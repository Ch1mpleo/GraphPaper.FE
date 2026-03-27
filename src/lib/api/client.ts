import { getToken } from "@/lib/auth/token";
import type { ApiResponse } from "./types";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "https://guitar-unlock-immunology-justify.trycloudflare.com";

function readMessage(payload: ApiResponse | null): string {
  if (!payload) return "Request failed.";
  return (
    payload?.value?.message ??
    payload?.value?.error ??
    payload?.message ??
    payload?.error ??
    "Request failed."
  );
}

export function unwrapData<T>(payload: ApiResponse<T>): T {
  if (payload?.value?.data !== undefined) return payload.value.data as T;
  if (payload?.data !== undefined) return payload.data as T;
  return payload as unknown as T;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {};

  // Copy caller-provided headers
  if (options.headers) {
    Object.assign(headers, options.headers);
  }

  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  // Don't set Content-Type for FormData (browser sets it with boundary)
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const url = path.startsWith("http") ? path : `${BASE_URL}${path}`;

  const response = await fetch(url, { ...options, headers });

  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(readMessage(payload));
  }

  return payload as ApiResponse<T>;
}
