# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Artifacts

### PDF Translator (`artifacts/pdf-translator`)
- **Type**: React + Vite frontend with a serverless API route
- **Preview path**: `/`
- **Purpose**: Upload PDF files and translate pages using Gemini AI. Captures the rendered PDF canvas and sends it to Gemini for translation.
- **Key features**:
  - Settings dialog for source/target language and notes; settings are persisted to localStorage
  - Gemini API calls use a server-side API key and a configurable model (`GEMINI_MODEL`, default: `gemini-3.5-flash-lite`)
  - Split-screen: PDF viewer (left) with zoom in/out/reset and page navigation, translation output (right)
  - Centered "Translate" button between panels — captures the PDF canvas and calls the server-side Gemini API route
  - Donation section in settings with BNB QR code and wallet address
- **Dependencies**: `pdfjs-dist` for PDF rendering, Gemini REST API for translation

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
