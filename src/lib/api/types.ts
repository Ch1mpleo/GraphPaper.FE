// ─── Auth ───────────────────────────────────────────────────────────────────

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthData {
  accessToken: string;
}

// ─── Document ────────────────────────────────────────────────────────────────

export interface Document {
  id: string;
  fileName: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DocumentListData {
  items: Document[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

// ─── Mindmap ─────────────────────────────────────────────────────────────────

export interface EntityData {
  name: string;
  entityType: string;
  description?: string;
}

export interface MindmapData {
  documentId: string;
  mermaidCode: string;
  entityIndex: Record<string, EntityData>;
  createdAt?: string;
}

// ─── Generic API wrapper ─────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  value?: {
    data?: T;
    message?: string;
    error?: string;
  };
  data?: T;
  message?: string;
  error?: string;
}
