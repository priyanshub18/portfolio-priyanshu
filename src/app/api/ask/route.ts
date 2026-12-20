import { NextResponse } from "next/server";
import { PROFILE } from "@/data/profile";
import { EXPERIENCES } from "@/data/experience";
import { PROJECTS } from "@/data/projects";

interface AskResponse {
  answer: string;
  links: Array<{ label: string; href: string; external?: boolean }>;
  engine: "gemini" | "instant";
}

function buildResumeContext() {
  const expText = EXPERIENCES.map(
    (e) =>
      `- ${e.company} (${e.companyTag}, ${e.role}, ${e.period}): ${e.bullets.join(" ")}`
  ).join("\n");
  const projText = PROJECTS.map(
    (p) => `- ${p.title} (${p.year}, ${p.stack.join(", ")}): ${p.bullets.join(" ")}`
  ).join("\n");
  const achText = PROFILE.achievements
    .map((a) => `- ${a.rank}: ${a.title} (${a.detail})`)
    .join("\n");

  return `Candidate: ${PROFILE.fullName}
Education: ${PROFILE.education.institution}, ${PROFILE.education.degree} (${PROFILE.education.period}), CGPA ${PROFILE.education.cgpa}, ${PROFILE.education.rank}.
Contact: ${PROFILE.email} | ${PROFILE.phone} | GitHub: github.com/priyanshub18
Experience:\n${expText}
Projects:\n${projText}
Achievements:\n${achText}
Skills: ${PROFILE.skills.map((s) => `${s.label}: ${s.items.join(", ")}`).join(" | ")}`;
}

function instantAnswer(query: string): AskResponse {
  const q = query.toLowerCase();

  if (q.includes("yc") || q.includes("decawork") || q.includes("agent") || q.includes("kill") || q.includes("workos")) {
    const exp = EXPERIENCES[0];
    return {
      engine: "instant",
      answer: `At Decawork AI (Y Combinator S26, Founding Engineer Intern), Priyanshu built an LLM-agent gateway mediating 10 AI agents and internal tools with per-agent token-bucket rate limiting, request-level telemetry, and a <10s kill-switch revocation endpoint. He also integrated WorkOS (Okta, Entra ID) + ServiceNow for 800+ employees and wrote an intent-based policy evaluator auto-approving 70% of low-risk access tickets.`,
      links: [{ label: "Decawork AI Role Details", href: `/experience/${exp.slug}` }],
    };
  }

  if (q.includes("amex") || q.includes("american express") || q.includes("banking") || q.includes("playwright") || q.includes("underwriting")) {
    const exp = EXPERIENCES[1];
    return {
      engine: "instant",
      answer: `At American Express (Product Development Intern), Priyanshu standardized Open Banking API payload contracts across 5 teams, built a Playwright rule-validation framework covering 100+ market banking rules (-40% validation time across 6 UAT cycles), and authored 60+ credit underwriting rules across Japan, Canada, and Mexico contributing $2.8M in pre-tax income and 4,000+ net new active accounts.`,
      links: [{ label: "American Express Role Details", href: `/experience/${exp.slug}` }],
    };
  }

  if (q.includes("interact") || q.includes("humanisys") || q.includes("rag") || q.includes("pgvector") || q.includes("sse") || q.includes("remix")) {
    const exp = EXPERIENCES[2];
    return {
      engine: "instant",
      answer: `At Interact AI (Software Engineer Intern, Sep 2025–Apr 2026), Priyanshu built async LLM worker pipelines (slide gen → voice cloning → avatar rendering) with retry queues, shipped a pgvector RAG search engine across 8+ internal repos cutting onboarding by 60% (10 days → 4), streamed live job progress over SSE, and owned the 8-screen InteractPitch admin dashboard in Remix, TypeScript, and React Query.`,
      links: [{ label: "Interact AI Role Details", href: `/experience/${exp.slug}` }],
    };
  }

  if (q.includes("examate") || q.includes("docker") || q.includes("sandbox") || q.includes("cgroup") || q.includes("postgres")) {
    const exp = EXPERIENCES[3];
    return {
      engine: "instant",
      answer: `At Examate (Software Engineer Intern), Priyanshu built a Docker code execution sandbox with Linux cgroup memory limits and process timeouts (cutting grading time 25% via test-case caching) and engineered REST APIs + PostgreSQL schemas with cursor pagination keeping gradebook responses under 100ms for 800+ institutional users.`,
      links: [{ label: "Examate Role Details", href: `/experience/${exp.slug}` }],
    };
  }

  if (q.includes("interviewly") || q.includes("viberoom") || q.includes("project") || q.includes("webrtc") || q.includes("socket")) {
    return {
      engine: "instant",
      answer: `Priyanshu shipped two live end-to-end apps: Interviewly (AI recruitment platform with live WebRTC video rooms hosting 10+ interviews, 100+ Gemini API flashcards, and real-time Convex sync) and VibeRoom (synchronized music social rooms over Node.js & Socket.io holding <80ms latency across 20+ concurrent rooms).`,
      links: [
        { label: "Interviewly Details", href: "/projects/interviewly" },
        { label: "VibeRoom Details", href: "/projects/viberoom" },
      ],
    };
  }

  if (q.includes("gate") || q.includes("cgpa") || q.includes("rank") || q.includes("education") || q.includes("nit") || q.includes("college")) {
    return {
      engine: "instant",
      answer: `Priyanshu is pursuing a B.Tech in CSE at NIT Jalandhar (2023–2027) with a 9.52/10 CGPA (Academic Rank 2 of 1,200 — top 0.2%, with 9.96 SGPA in 3rd & 4th semesters). He secured GATE 2026 AIR 1129 in CSE (top 0.6% among 200,000+ candidates), placed Top 10 at HackMol 6.0 (250+ teams), and won 1st Place at GDSC CodeStorm.`,
      links: [{ label: "Open Resume PDF", href: PROFILE.resumeUrl, external: true }],
    };
  }

  if (q.includes("skill") || q.includes("stack") || q.includes("language") || q.includes("python") || q.includes("node") || q.includes("typescript")) {
    return {
      engine: "instant",
      answer: `Core stack — Languages: C++, Java, Python, TypeScript, JavaScript, SQL. Backend: Node.js, Express, FastAPI, REST, WebSockets, Socket.io, SSE, JWT, WorkOS. AI/LLM: LLM Agents, RAG, pgvector, Embeddings, Gemini API. Data/Cloud: PostgreSQL, MongoDB, DynamoDB, Convex, AWS S3, Docker, Linux. Frontend: React, Next.js, Remix, TanStack Query, Playwright.`,
      links: [{ label: "View Stack Matrix", href: "/#stack" }],
    };
  }

  if (q.includes("contact") || q.includes("email") || q.includes("hire") || q.includes("phone") || q.includes("reach")) {
    return {
      engine: "instant",
      answer: `You can reach Priyanshu directly at ${PROFILE.email} or ${PROFILE.phone}, explore his code at github.com/priyanshub18, or grab his full PDF resume below.`,
      links: [
        { label: "Open Resume PDF", href: PROFILE.resumeUrl, external: true },
        { label: "Email Priyanshu", href: `mailto:${PROFILE.email}`, external: true },
      ],
    };
  }

  return {
    engine: "instant",
    answer: `Priyanshu Bhardwaj is a Backend & AI Systems engineer at NIT Jalandhar (9.52 CGPA, Rank 2/1,200, GATE 2026 AIR 1129) with 4 production internships across Decawork AI (YC S26), American Express ($2.8M underwriting impact), Interact AI (-60% onboarding via pgvector RAG), and Examate (Docker cgroup sandbox). Ask about any company, project, or skill!`,
    links: [
      { label: "Decawork AI (YC S26)", href: "/experience/decawork-ai-yc-s26" },
      { label: "American Express", href: "/experience/american-express" },
      { label: "Resume PDF", href: PROFILE.resumeUrl, external: true },
    ],
  };
}

export async function POST(request: Request) {
  let question = "";
  try {
    const body = (await request.json()) as { question?: string };
    question = (body.question ?? "").trim().slice(0, 300);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!question) {
    return NextResponse.json({ error: "Question is required" }, { status: 400 });
  }

  const fallback = instantAnswer(question);
  const geminiKey = process.env.GEMINI_API_KEY;

  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are Priyanshu Bhardwaj's concise portfolio assistant. Answer the recruiter's question strictly using the resume facts below in 2-3 sharp, punchy sentences. Never invent metrics.\n\n${buildResumeContext()}\n\nQuestion: ${question}`,
                  },
                ],
              },
            ],
          }),
          signal: AbortSignal.timeout(6000),
        }
      );

      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return NextResponse.json({
            engine: "gemini",
            answer: text,
            links: fallback.links,
          } satisfies AskResponse);
        }
      }
    } catch {
      // Fall back seamlessly to instant grounded engine
    }
  }

  return NextResponse.json(fallback satisfies AskResponse);
}
