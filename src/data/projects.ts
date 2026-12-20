export interface ProjectItem {
  slug: string;
  index: string;
  year: string;
  title: string;
  subtitle: string;
  category: string;
  tagline: string;
  accentNote: string;
  visualType: "interviewly" | "viberoom";
  repoUrl: string;
  liveUrl: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  bullets: string[];
  decisions: {
    challenge: string;
    solution: string;
  }[];
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: "interviewly",
    index: "01",
    year: "APR 2025",
    title: "Interviewly",
    subtitle: "AI Interview & Recruitment Platform",
    category: "AI + REAL-TIME WEBRTC",
    tagline:
      "End-to-end recruitment platform combining live WebRTC video interview rooms, Gemini-generated prep sets, and real-time Convex sync.",
    accentNote: "100+ AI FLASHCARDS & LIVE WEBRTC",
    visualType: "interviewly",
    repoUrl: "https://github.com/priyanshub18/interviewly",
    liveUrl: "https://interviewly-vert.vercel.app/",
    metrics: [
      { label: "LIVE SESSIONS", value: "10+ Hosted" },
      { label: "AI PREP SETS", value: "100+ Cards" },
      { label: "STATE SYNC", value: "Real-Time" },
      { label: "VIDEO ENGINE", value: "WebRTC P2P" },
    ],
    stack: ["Convex", "Gemini API", "WebRTC", "Next.js", "TypeScript"],
    bullets: [
      "Built a full recruitment platform featuring a job board, live WebRTC video interview rooms, and AI prep tools (flashcards + practice quizzes), hosting 10+ live sessions.",
      "Generated 100+ personalized flashcards and question sets via the Gemini API.",
      "Synchronized the resume builder, job tracker, and quiz panel in real time on a reactive Convex backend.",
    ],
    decisions: [
      {
        challenge:
          "Keeping resume edits, application statuses, and quiz scores synchronized without manual refreshes",
        solution:
          "Used Convex reactive queries so any mutation across the resume builder, job tracker, or AI prep panel propagates immediately to connected clients.",
      },
      {
        challenge: "Generating structured, role-relevant interview flashcards reliably from an LLM",
        solution:
          "Enforced strict schema prompts against the Gemini API and persisted generated sets directly into Convex for instant replay and tracking.",
      },
    ],
  },
  {
    slug: "viberoom",
    index: "02",
    year: "MAR 2025",
    title: "VibeRoom",
    subtitle: "Synchronized Music Social App",
    category: "REAL-TIME WEBSOCKETS",
    tagline:
      "Multiplayer listening rooms synchronizing live music playback across listeners over WebSocket event streams at sub-80ms latency.",
    accentNote: "SUB-80MS SYNC ACROSS 20+ ROOMS",
    visualType: "viberoom",
    repoUrl: "https://github.com/priyanshub18/viberoom",
    liveUrl: "https://viberoom-9k5u.onrender.com/",
    metrics: [
      { label: "SYNC LATENCY", value: "< 80 ms" },
      { label: "CONCURRENCY", value: "20+ Rooms" },
      { label: "TRANSPORT", value: "WebSockets" },
      { label: "PLAYBACK", value: "Live Sync" },
    ],
    stack: ["Node.js", "WebSockets", "Socket.io", "TypeScript", "React"],
    bullets: [
      "Engineered synchronized music playback across distributed listeners over persistent WebSocket event streams.",
      "Held sub-80ms playback alignment latency across 20+ concurrent listening rooms with room-scoped state broadcast.",
    ],
    decisions: [
      {
        challenge: "Preventing audio playback drift between clients joining a room mid-track",
        solution:
          "Broadcast authoritative server timestamps alongside play/pause/seek events so late-joining listeners compute elapsed offset and snap directly into sync.",
      },
    ],
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
