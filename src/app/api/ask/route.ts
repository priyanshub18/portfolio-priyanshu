import { NextResponse } from "next/server";
import { PROFILE } from "@/data/profile";
import { EXPERIENCES } from "@/data/experience";
import { PROJECTS } from "@/data/projects";
import {
  type AIAskResponse,
  type AIDestination,
  buildLinksForDestination,
  getContextualFollowUps,
  resolveHybridDestination,
} from "@/lib/ai-navigation";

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
Highlights:\n${achText}
Skills: ${PROFILE.skills.map((s) => `${s.label}: ${s.items.join(", ")}`).join(" | ")}`;
}

function fallbackCopyForDestination(dest: AIDestination): string {
  if (dest.sectionId === "experience") {
    if (dest.itemSlug === "decawork-ai-yc-s26") {
      return "At Decawork AI (YC S26), Priyanshu built an LLM-agent gateway mediating 10 AI agents with token-bucket rate limiting and a <10s kill-switch, plus WorkOS + ServiceNow sync for 800+ employees auto-approving 70% of low-risk access tickets.";
    }
    if (dest.itemSlug === "american-express") {
      return "At American Express, Priyanshu standardized Open Banking API contracts across 5 teams, cut UAT validation time 40% with a Playwright framework for 100+ banking rules, and authored 60+ credit underwriting rules across Japan, Canada, and Mexico driving $2.8M in pre-tax income.";
    }
    if (dest.itemSlug === "interact-ai") {
      return "At Interact AI, Priyanshu built async LLM worker pipelines (slides → voice cloning → avatar rendering) with SSE progress streaming and shipped a pgvector RAG search engine across 8+ repos that cut developer onboarding by 60%.";
    }
    if (dest.itemSlug === "examate") {
      return "At Examate, Priyanshu engineered a Docker code execution sandbox with Linux cgroup limits (cutting grading time 25%) and optimized PostgreSQL gradebook APIs with cursor pagination to stay under 100ms for 800+ institutional users.";
    }
  }

  if (dest.sectionId === "projects") {
    if (dest.itemSlug === "viberoom") {
      return "VibeRoom is a synchronized social music app built with Node.js and Socket.io maintaining <80ms playback drift across 20+ concurrent listener rooms.";
    }
    return "Interviewly is an AI recruitment platform with live WebRTC video interview rooms (10+ sessions hosted), 100+ AI prep flashcards, and real-time Convex sync.";
  }

  if (dest.sectionId === "telemetry") {
    return "Here is Priyanshu's live auto-synced GitHub contribution matrix, recently active repositories, and real-time LeetCode problem-solving telemetry.";
  }

  if (dest.sectionId === "stack") {
    return "Priyanshu works across TypeScript, Python, Node.js, FastAPI, PostgreSQL/pgvector, Docker, AWS, React, and Next.js — applied across 4 production backend & AI systems internships.";
  }

  if (dest.sectionId === "contact") {
    return `You can reach Priyanshu directly at ${PROFILE.email} or ${PROFILE.phone}, grab his PDF resume, or connect on GitHub and LinkedIn.`;
  }

  return "Priyanshu Bhardwaj is a Backend & AI Systems engineer with 4 production internships across Decawork AI (YC S26), American Express ($2.8M underwriting impact), Interact AI (-60% onboarding via pgvector RAG), and Examate (Docker cgroup sandbox).";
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

  // Deterministic, instant hybrid routing (zero extra model latency)
  const destination = resolveHybridDestination(question);
  const links = buildLinksForDestination(destination);
  const followUps = getContextualFollowUps(destination);
  const fallbackAnswer = fallbackCopyForDestination(destination);

  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (geminiKey) {
    const models = [
      process.env.GEMINI_MODEL?.trim(),
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
    ].filter((m): m is string => Boolean(m));

    const prompt = `You are Priyanshu Bhardwaj's portfolio assistant. Answer the visitor's question in 2 concise, natural, high-impact sentences strictly grounded in the facts below. Lead with his 4 production internships and real engineering impact rather than academics unless specifically asked about education. Plain text only (no markdown bullets or asterisks). Never invent metrics.

${buildResumeContext()}

Question: ${question}`;

    for (const model of models) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiKey,
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                maxOutputTokens: 160,
                temperature: 0.3,
              },
            }),
            signal: AbortSignal.timeout(8000),
          }
        );

        if (res.ok) {
          const json = (await res.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) {
            return NextResponse.json({
              answer: text,
              destination,
              links,
              followUps,
            } satisfies AIAskResponse);
          }
        }
      } catch {
        // Try next model or fall back cleanly
      }
    }
  }

  return NextResponse.json({
    answer: fallbackAnswer,
    destination,
    links,
    followUps,
  } satisfies AIAskResponse);
}
