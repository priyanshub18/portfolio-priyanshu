import { PROFILE } from "@/data/profile";
import { EXPERIENCES } from "@/data/experience";
import { PROJECTS } from "@/data/projects";

export type AISectionId =
  | "hero"
  | "experience"
  | "projects"
  | "telemetry"
  | "stack"
  | "contact";

export interface AIDestination {
  sectionId: AISectionId;
  itemSlug?: string;
  label: string;
  confident: boolean;
}

export interface AILinkItem {
  label: string;
  href?: string;
  external?: boolean;
  sectionId?: AISectionId;
  itemSlug?: string;
  action?: "copy-email";
}

export interface AIAskResponse {
  answer: string;
  destination: AIDestination;
  links: AILinkItem[];
  followUps: string[];
}

export interface AINavigateEventDetail {
  sectionId: AISectionId;
  itemSlug?: string;
  label?: string;
}

export interface AIAnswerEventDetail {
  id: number;
  question: string;
  answer: string;
  loading?: boolean;
  destination: AIDestination;
  links: AILinkItem[];
  followUps: string[];
}

/**
 * Deterministic 0ms hybrid router: immediately identifies the best section & item
 * so the page starts gliding before the LLM finishes generating text.
 */
export function resolveHybridDestination(query: string): AIDestination {
  const q = query.toLowerCase();

  if (
    q.includes("yc") ||
    q.includes("decawork") ||
    q.includes("agent") ||
    q.includes("gateway") ||
    q.includes("kill") ||
    q.includes("workos") ||
    q.includes("servicenow") ||
    q.includes("founding")
  ) {
    return {
      sectionId: "experience",
      itemSlug: "decawork-ai-yc-s26",
      label: "Decawork AI (YC S26)",
      confident: true,
    };
  }

  if (
    q.includes("amex") ||
    q.includes("american express") ||
    q.includes("banking") ||
    q.includes("playwright") ||
    q.includes("underwriting") ||
    q.includes("2.8") ||
    q.includes("japan") ||
    q.includes("canada")
  ) {
    return {
      sectionId: "experience",
      itemSlug: "american-express",
      label: "American Express",
      confident: true,
    };
  }

  if (
    q.includes("interact") ||
    q.includes("humanisys") ||
    q.includes("rag") ||
    q.includes("pgvector") ||
    q.includes("sse") ||
    q.includes("remix") ||
    q.includes("pipeline") ||
    q.includes("onboarding") ||
    q.includes("avatar") ||
    q.includes("voice")
  ) {
    return {
      sectionId: "experience",
      itemSlug: "interact-ai",
      label: "Interact AI",
      confident: true,
    };
  }

  if (
    q.includes("examate") ||
    q.includes("docker") ||
    q.includes("sandbox") ||
    q.includes("cgroup") ||
    q.includes("grading") ||
    q.includes("gradebook")
  ) {
    return {
      sectionId: "experience",
      itemSlug: "examate",
      label: "Examate",
      confident: true,
    };
  }

  if (
    q.includes("viberoom") ||
    q.includes("music") ||
    q.includes("socket") ||
    q.includes("playback") ||
    q.includes("80ms")
  ) {
    return {
      sectionId: "projects",
      itemSlug: "viberoom",
      label: "VibeRoom",
      confident: true,
    };
  }

  if (
    q.includes("interviewly") ||
    q.includes("project") ||
    q.includes("build") ||
    q.includes("webrtc") ||
    q.includes("convex") ||
    q.includes("flashcard") ||
    q.includes("live app")
  ) {
    return {
      sectionId: "projects",
      itemSlug: "interviewly",
      label: "Interviewly",
      confident: true,
    };
  }

  if (
    q.includes("github") ||
    q.includes("leetcode") ||
    q.includes("commit") ||
    q.includes("activity") ||
    q.includes("telemetry") ||
    q.includes("repo") ||
    q.includes("dsa") ||
    q.includes("coding") ||
    q.includes("open source")
  ) {
    return {
      sectionId: "telemetry",
      label: "Live Activity",
      confident: true,
    };
  }

  if (
    q.includes("skill") ||
    q.includes("stack") ||
    q.includes("tech") ||
    q.includes("language") ||
    q.includes("python") ||
    q.includes("node") ||
    q.includes("typescript") ||
    q.includes("postgres") ||
    q.includes("fastapi") ||
    q.includes("aws") ||
    q.includes("gate") ||
    q.includes("cgpa") ||
    q.includes("education") ||
    q.includes("nit") ||
    q.includes("award") ||
    q.includes("hackathon")
  ) {
    return {
      sectionId: "stack",
      label: "Tech Stack",
      confident: true,
    };
  }

  if (
    q.includes("contact") ||
    q.includes("email") ||
    q.includes("hire") ||
    q.includes("phone") ||
    q.includes("reach") ||
    q.includes("resume") ||
    q.includes("cv") ||
    q.includes("linkedin") ||
    q.includes("call")
  ) {
    return {
      sectionId: "contact",
      label: "Contact & Resume",
      confident: true,
    };
  }

  // Broad / recruiter overview defaults smoothly to Experience
  return {
    sectionId: "experience",
    itemSlug: "decawork-ai-yc-s26",
    label: "Experience Overview",
    confident: false,
  };
}

export function buildLinksForDestination(dest: AIDestination): AILinkItem[] {
  const links: AILinkItem[] = [
    {
      label: `Jump to ${dest.label}`,
      sectionId: dest.sectionId,
      itemSlug: dest.itemSlug,
    },
  ];

  if (dest.sectionId === "experience" && dest.itemSlug) {
    const exp = EXPERIENCES.find((e) => e.slug === dest.itemSlug);
    if (exp) {
      links.push({
        label: `${exp.company} Role Details`,
        href: `/experience/${exp.slug}`,
      });
    }
  } else if (dest.sectionId === "projects" && dest.itemSlug) {
    const proj = PROJECTS.find((p) => p.slug === dest.itemSlug);
    if (proj) {
      links.push({
        label: `Launch ${proj.title}`,
        href: proj.liveUrl,
        external: true,
      });
      links.push({
        label: "Case Study",
        href: `/projects/${proj.slug}`,
      });
    }
  } else if (dest.sectionId === "contact") {
    links.push({ label: "Copy Email", action: "copy-email" });
    links.push({ label: "Resume PDF", href: PROFILE.resumeUrl, external: true });
  } else if (dest.sectionId === "telemetry") {
    links.push({
      label: "GitHub Profile",
      href: "https://github.com/priyanshub18",
      external: true,
    });
  } else if (dest.sectionId === "stack") {
    links.push({ label: "Resume PDF", href: PROFILE.resumeUrl, external: true });
  }

  return links;
}

export function getContextualFollowUps(dest: AIDestination): string[] {
  if (dest.sectionId === "experience") {
    if (dest.itemSlug === "decawork-ai-yc-s26") {
      return ["American Express $2.8M impact", "RAG & AI pipelines at Interact AI", "See live projects"];
    }
    if (dest.itemSlug === "american-express") {
      return ["What did he build at YC S26?", "Docker sandbox at Examate", "View tech stack"];
    }
    if (dest.itemSlug === "interact-ai") {
      return ["Decawork AI agent gateway", "Examate Docker sandbox", "Contact & resume"];
    }
    return ["Decawork AI (YC S26)", "American Express impact", "Shipped live projects"];
  }

  if (dest.sectionId === "projects") {
    return dest.itemSlug === "interviewly"
      ? ["Show me VibeRoom", "Live GitHub & LeetCode", "Production internships"]
      : ["Show me Interviewly", "Live GitHub & LeetCode", "Contact & resume"];
  }

  if (dest.sectionId === "telemetry") {
    return ["4× production internships", "Core tech stack", "Contact & resume"];
  }

  if (dest.sectionId === "stack") {
    return ["YC S26 agent gateway", "Shipped live projects", "Contact & resume"];
  }

  return ["30-second recruiter summary", "Decawork AI (YC S26)", "American Express impact"];
}

export function navigateToAIDestination(detail: AINavigateEventDetail) {
  if (typeof window === "undefined") return;

  const navEvent = new CustomEvent<AINavigateEventDetail>("portfolio:ai-navigate", {
    detail,
    cancelable: true,
  });
  const shouldDefaultScroll = window.dispatchEvent(navEvent);
  window.dispatchEvent(new CustomEvent("portfolio:pulse-3d"));

  if (!shouldDefaultScroll) return;

  window.setTimeout(() => {
    const target = document.getElementById(detail.sectionId);
    if (!target) return;
    const navbarOffset = 72;
    const top = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY - navbarOffset
    );
    window.scrollTo({ top, behavior: "smooth" });
  }, 80);
}

let entrySeq = 0;

export function nextAIEntryId(): number {
  entrySeq += 1;
  return entrySeq;
}

export function broadcastAIAnswer(detail: AIAnswerEventDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<AIAnswerEventDetail>("portfolio:ai-answer", { detail })
  );
}
