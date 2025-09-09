#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "fs";
import { execSync } from "child_process";
import path from "path";

function createDir(p) {
  mkdirSync(p, { recursive: true });
  console.log("📂 Created:", p);
}

function createFile(p, content = "") {
  writeFileSync(p, content);
  console.log("📄 Created:", p);
}

const root = process.cwd();

// ---------------------------
// Root Monorepo
// ---------------------------
createFile(path.join(root, "package.json"), JSON.stringify({
  name: "giftbridge",
  private: true,
  version: "1.0.0",
  scripts: {
    dev: "pnpm -r dev",
    build: "pnpm -r build"
  },
  workspaces: ["apps/*", "packages/*"]
}, null, 2));

createDir(path.join(root, "apps"));
createDir(path.join(root, "packages"));
createDir(path.join(root, "infra"));
createDir(path.join(root, "ops"));

// ---------------------------
// Frontend (Next.js)
// ---------------------------
const web = path.join(root, "apps/web");
createDir(web);
execSync("pnpm create next-app@latest . --ts --eslint --app", { cwd: web, stdio: "inherit" });

// Supabase client
const libDir = path.join(web, "lib");
createDir(libDir);
createFile(path.join(libDir, "supabaseClient.ts"), `
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
`);

// ---------------------------
// Backend (Node.js native HTTP)
// ---------------------------
const backend = path.join(root, "apps/orchestrator");
createDir(path.join(backend, "src/api/v1/controllers"));
createDir(path.join(backend, "src/api/v1/routes"));
createDir(path.join(backend, "src/services"));
createDir(path.join(backend, "src/utils"));
createDir(path.join(backend, "src/config"));
createDir(path.join(backend, "src/workers"));

createFile(path.join(backend, "package.json"), JSON.stringify({
  name: "orchestrator",
  version: "1.0.0",
  main: "src/index.js",
  type: "module",
  scripts: {
    dev: "node src/index.js",
    start: "NODE_ENV=production node src/index.js"
  },
  dependencies: {}
}, null, 2));

createFile(path.join(backend, "src/index.js"), `
import http from "http";
import { router } from "./api/v1/routes/index.js";

const PORT = process.env.PORT || 4000;

const server = http.createServer((req, res) => {
  router(req, res);
});

server.listen(PORT, () => {
  console.log("🚀 Orchestrator API running on port", PORT);
});
`);

createFile(path.join(backend, "src/api/v1/routes/index.js"), `
import { orderController } from "../controllers/order.controller.js";

export function router(req, res) {
  if (req.url === "/api/v1/orders" && req.method === "GET") {
    return orderController.getAll(req, res);
  }
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not Found" }));
}
`);

createFile(path.join(backend, "src/api/v1/controllers/order.controller.js"), `
export const orderController = {
  getAll: (req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify([{ id: 1, item: "Flowers" }, { id: 2, item: "Cake" }]));
  }
};
`);

// ---------------------------
// Shared Packages
// ---------------------------
const sharedTypes = path.join(root, "packages/shared-types");
createDir(sharedTypes);
createFile(path.join(sharedTypes, "index.ts"), `
export interface OrderDTO {
  id: number;
  item: string;
  status?: string;
}
`);

// ---------------------------
// Rules Directory
// ---------------------------
const rules = path.join(root, "rules");

// Global
createDir(path.join(rules, "global"));
createFile(path.join(rules, "global/coding-standards.md"), `
# Coding Standards
- Files: kebab-case
- Functions: camelCase
- Classes: PascalCase
- Constants: UPPER_CASE
`);
createFile(path.join(rules, "global/security.md"), `
# Security Rules
- Never commit API keys
- Use env vars only
- Sanitize all user input
`);
createFile(path.join(rules, "global/api-versioning.md"), `
# API Versioning
- All routes live under /api/v1/*
- v2+ must deprecate v1 gracefully
`);
createFile(path.join(rules, "global/testing.md"), `
# Testing Rules
- Jest for backend
- Playwright for frontend
- Coverage > 80%
`);

// Frontend
createDir(path.join(rules, "frontend"));
createFile(path.join(rules, "frontend/rules.md"), `
# Frontend Rules
- Use Next.js App Router
- State management: Zustand
- All components must be typed
`);
createFile(path.join(rules, "frontend/ui-components.md"), `
# UI Components
- Place under /components/ui/
- Must be reusable and documented
`);
createFile(path.join(rules, "frontend/state-management.md"), `
# State Management
- Use Zustand for global store
- No Redux or Context API unless justified
`);

// Backend
createDir(path.join(rules, "backend"));
createFile(path.join(rules, "backend/rules.md"), `
# Backend Rules
- Use native Node.js HTTP
- No Express/Koa/Nest
- Controllers delegate to services
`);
createFile(path.join(rules, "backend/services.md"), `
# Services
- Contain business logic
- Stateless, reusable
- Return promises
`);
createFile(path.join(rules, "backend/error-handling.md"), `
# Error Handling
- Always return JSON errors:
{ "error": "Message", "code": "ERR_CODE" }
`);

// Agents
createDir(path.join(rules, "agents"));
createFile(path.join(rules, "agents/backend-tasks.json"), JSON.stringify({
  tasks: [
    {
      id: "create-endpoint",
      description: "Add new endpoint to v1 API",
      steps: [
        "Add route in /src/api/v1/routes/",
        "Add controller in /src/api/v1/controllers/",
        "Add service logic in /src/services/",
        "Update shared-types if needed",
        "Write Jest test in /tests/"
      ]
    }
  ]
}, null, 2));

createFile(path.join(rules, "agents/frontend-tasks.json"), JSON.stringify({
  tasks: [
    {
      id: "create-page",
      description: "Scaffold new Next.js page",
      steps: [
        "Create folder under /app/",
        "Add page.tsx with metadata",
        "Connect Supabase via lib/supabaseClient.ts",
        "Write Jest + Playwright tests"
      ]
    },
    {
      id: "create-component",
      description: "Add reusable UI component",
      steps: [
        "Place under /components/ui/",
        "Use Tailwind + shadcn/ui",
        "Document props with TS",
        "Add Storybook if needed"
      ]
    }
  ]
}, null, 2));

createFile(path.join(rules, "agents/testing-tasks.json"), JSON.stringify({
  tasks: [
    {
      id: "write-unit-test",
      description: "Write Jest unit test for backend service"
    },
    {
      id: "write-e2e-test",
      description: "Write Playwright e2e test for frontend page"
    }
  ]
}, null, 2));

createFile(path.join(rules, "agents/docs-tasks.json"), JSON.stringify({
  tasks: [
    {
      id: "update-readme",
      description: "Update project README with new feature details"
    }
  ]
}, null, 2));

// Workflows
createDir(path.join(rules, "workflows"));
createFile(path.join(rules, "workflows/feature-workflow.md"), `
# Feature Workflow
1. Checkout feature branch
2. Implement using rules
3. Write tests
4. Open PR
`);
createFile(path.join(rules, "workflows/bugfix-workflow.md"), `
# Bugfix Workflow
1. Reproduce bug
2. Add regression test
3. Fix in services layer
4. Verify tests pass
`);
createFile(path.join(rules, "workflows/release-workflow.md"), `
# Release Workflow
1. Bump version
2. Run tests
3. Deploy to staging
4. Deploy to prod
`);

console.log("✅ Full project scaffolding (with rules) complete!");

