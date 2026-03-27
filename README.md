# GraphPaper FE

A high-tech, NotebookLM-inspired frontend for the **GraphPaper GraphRAG engine** — a .NET backend that extracts structured knowledge from research papers and renders it as interactive Mermaid knowledge graphs backed by PostgreSQL.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS + custom design tokens |
| UI primitives | Radix UI + Lucide icons |
| Graph rendering | Mermaid 11 (client-side, dark-themed) |
| Auth | JWT stored in `localStorage` |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Install

```bash
npm install
```

### Configure environment

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_API_BASE_URL=https://your-backend-url.com
```

### Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build for production

```bash
npm run build
npm run start
```

---

## Project Structure

```
src/
├── app/
│   ├── auth/          # Register + Login page
│   ├── upload/        # Upload PDF/DOCX, auto-generate graph
│   ├── documents/     # Paginated document list + detail view
│   ├── mindmap/       # Graph viewer (GET + regenerate)
│   ├── layout.tsx     # Root layout with sidebar + toast provider
│   └── globals.css    # Design tokens, Mermaid theme overrides
├── components/
│   ├── layout/
│   │   └── AppShell.tsx      # Sticky sidebar + top bar
│   ├── graph/
│   │   ├── MermaidViewer.tsx # Pan/zoom graph canvas + fullscreen dialog
│   │   └── EntityPanel.tsx   # Slide-over entity detail panel
│   └── ui/
│       └── Button, Input, Card, Badge, Toast, Skeleton
└── lib/
    ├── api/
    │   ├── client.ts   # Fetch wrapper (auth header, unwrapData)
    │   └── types.ts    # TypeScript types for all API shapes
    ├── auth/
    │   └── token.ts    # JWT helpers (get / set / clear)
    └── utils.ts        # cn(), formatDate(), sleep(), truncate()
```

---

## API Endpoints Used

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create account |
| `POST` | `/api/auth/login` | Login, returns `accessToken` |
| `POST` | `/api/document/upload` | Upload PDF or DOCX |
| `GET` | `/api/document` | List documents (paginated) |
| `GET` | `/api/document/:id` | Document detail |
| `GET` | `/api/document/:id/mindmap` | Fetch Mermaid graph |
| `POST` | `/api/document/:id/mindmap/regenerate` | Regenerate graph |

---

## Graph Viewer Features

- **Scroll to zoom** toward the cursor (vector-crisp at any scale)
- **Drag to pan** across large graphs
- **Fullscreen dialog** with independent pan/zoom
- **Click nodes** to open the entity detail slide-over panel
- **SVG download** button on the Mindmap page

---

## Design System

| Token | Value |
|---|---|
| Background | `#070A12` |
| Surface | `#0B1020` |
| Elevated | `#111A33` |
| Accent cyan | `#22D3EE` |
| Accent violet | `#A78BFA` |
| Accent lime | `#A3E635` |
| Danger | `#FB7185` |
