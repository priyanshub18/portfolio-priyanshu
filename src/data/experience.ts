export interface ExperienceItem {
  slug: string;
  index: string;
  period: string;
  company: string;
  companyTag: string;
  logoUrl: string;
  logoSurface: "dark" | "light" | "brand";
  role: string;
  location: string;
  headlineMetric: string;
  headlineMetricLabel: string;
  summary: string;
  bullets: string[];
  stack: string[];
  highlights: { label: string; value: string }[];
  focusAreas: string[];
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    slug: "decawork-ai-yc-s26",
    index: "01",
    period: "SEP 2026 — OCT 2026",
    company: "Decawork AI",
    companyTag: "Y COMBINATOR S26",
    logoUrl: "/logos/decawork.svg",
    logoSurface: "dark",
    role: "Founding Engineer Intern",
    location: "Remote",
    headlineMetric: "<10s",
    headlineMetricLabel: "AGENT KILL-SWITCH",
    summary:
      "Built LLM-agent gateway access controls, identity directory sync, and policy-driven approval automation for enterprise AI agents.",
    bullets: [
      "Contributed to an LLM-agent gateway mediating 10 AI agents and internal tools with per-agent token-bucket rate limiting, request logging/metrics, and a <10s kill-switch revocation endpoint.",
      "Integrated WorkOS (Okta, Entra ID) and ServiceNow to sync users and groups for 800+ employees.",
      "Wrote an intent-based policy evaluator auto-approving 70% of low-risk access tickets while routing elevated requests to human review.",
    ],
    stack: ["TypeScript", "Node.js", "WorkOS", "Okta / Entra ID", "ServiceNow", "LLM Agents"],
    highlights: [
      { label: "AI AGENTS GOVERNED", value: "10 Agents" },
      { label: "KILL-SWITCH REVOKE", value: "< 10 sec" },
      { label: "AUTO-APPROVED", value: "70% Tickets" },
      { label: "SYNCED DIRECTORY", value: "800+ Users" },
    ],
    focusAreas: [
      "Token-Bucket Per-Agent Rate Limiting",
      "Real-Time Kill-Switch Revocation",
      "WorkOS Enterprise Identity Sync",
      "Intent-Based Policy Engine",
    ],
  },
  {
    slug: "american-express",
    index: "02",
    period: "JUN 2026 — AUG 2026",
    company: "American Express",
    companyTag: "FINTECH & OPEN BANKING",
    logoUrl: "/logos/american-express.svg",
    logoSurface: "brand",
    role: "Product Development Intern",
    location: "Gurugram, India",
    headlineMetric: "$2.8M",
    headlineMetricLabel: "PRE-TAX INCOME IMPACT",
    summary:
      "Standardized Open Banking API contracts, built a Playwright rule-validation suite, and authored international credit underwriting rules.",
    bullets: [
      "Standardized third-party Open Banking API payload contracts and transformation schemas across 5 vendor, strategy, and engineering teams with 2 automated validation scripts.",
      "Built a Playwright test framework covering 100+ market-specific banking rules, cutting rule-deployment validation time by 40% across 6 UAT cycles.",
      "Authored 60+ underwriting rules across Japan, Canada, and Mexico, contributing to $2.8M in pre-tax income and 4,000+ net new active accounts.",
    ],
    stack: ["TypeScript", "Playwright", "Open Banking APIs", "JSON Schemas", "UAT Automation"],
    highlights: [
      { label: "PRE-TAX INCOME", value: "$2.8M" },
      { label: "NEW ACCOUNTS", value: "4,000+" },
      { label: "VALIDATION CUT", value: "-40% Time" },
      { label: "RULES COVERED", value: "100+ Market" },
    ],
    focusAreas: [
      "Open Banking API Standardization",
      "Automated Playwright Rule Suite",
      "JP / CA / MX Credit Underwriting",
      "Cross-Team Schema Contracts",
    ],
  },
  {
    slug: "interact-ai",
    index: "03",
    period: "SEP 2025 — APR 2026",
    company: "Interact AI",
    companyTag: "HUMANISYS AI • ENTERPRISE SAAS",
    logoUrl: "/logos/interact-ai.svg",
    logoSurface: "dark",
    role: "Software Engineer Intern",
    location: "Hybrid",
    headlineMetric: "-60%",
    headlineMetricLabel: "DEV ONBOARDING TIME",
    summary:
      "Engineered multi-stage async LLM job workers, pgvector RAG search across 8+ repos, SSE progress streaming, and full-stack SaaS dashboards.",
    bullets: [
      "Built async backend workers for multi-stage LLM pipelines (slide generation → voice cloning → avatar rendering) with retry queues and pooled DB connections.",
      "Built a pgvector RAG documentation search engine across 8+ internal repositories, cutting developer onboarding time by 60% (10 days to 4).",
      "Streamed live AI job progress via Server-Sent Events (SSE) with polling fallback and owned the 8-screen InteractPitch admin dashboard (Remix, TypeScript, React Query).",
    ],
    stack: ["TypeScript", "Node.js", "PostgreSQL", "pgvector", "SSE", "Remix", "TanStack Query"],
    highlights: [
      { label: "ONBOARDING CUT", value: "10d → 4d" },
      { label: "INDEXED REPOS", value: "8+ Repos" },
      { label: "SAAS PRODUCTS", value: "3 Shipped" },
      { label: "ADMIN DASHBOARD", value: "8 Screens" },
    ],
    focusAreas: [
      "Multi-Stage Async LLM Workers",
      "pgvector Semantic RAG Search",
      "SSE Streaming + Polling Fallback",
      "End-to-End Remix Admin Ownership",
    ],
  },
  {
    slug: "examate",
    index: "04",
    period: "APR 2025 — AUG 2025",
    company: "Examate",
    companyTag: "EDTECH INFRASTRUCTURE",
    logoUrl: "/logos/examate.svg",
    logoSurface: "light",
    role: "Software Engineer Intern",
    location: "Remote",
    headlineMetric: "<100ms",
    headlineMetricLabel: "GRADEBOOK API",
    summary:
      "Built an isolated Docker code execution sandbox with cgroup limits and optimized PostgreSQL LMS APIs serving 800+ institutional users.",
    bullets: [
      "Built a Docker sandbox executing untrusted student code under cgroup memory limits and process timeouts; test-case caching reduced grading time by 25%.",
      "Developed REST APIs and PostgreSQL schemas for an LMS serving 800+ institutional users, tuning queries with cursor-based pagination for <100ms gradebook responses.",
    ],
    stack: ["Docker", "Linux cgroups", "Node.js", "PostgreSQL", "REST APIs"],
    highlights: [
      { label: "GRADEBOOK API", value: "< 100 ms" },
      { label: "GRADING SPEEDUP", value: "-25% Time" },
      { label: "ACTIVE USERS", value: "800+ Users" },
      { label: "ISOLATION", value: "cgroups" },
    ],
    focusAreas: [
      "Docker + cgroup Code Sandboxing",
      "Cached Test-Case Evaluation",
      "PostgreSQL Cursor Pagination",
      "Institutional LMS REST APIs",
    ],
  },
];

export function getExperienceBySlug(slug: string): ExperienceItem | undefined {
  return EXPERIENCES.find((exp) => exp.slug === slug);
}
