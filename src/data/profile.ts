export interface SkillGroup {
  label: string;
  items: string[];
}

export interface AchievementItem {
  rank: string;
  title: string;
  detail: string;
  year: string;
}

export const PROFILE = {
  name: "Priyanshu",
  fullName: "Priyanshu Bhardwaj",
  handle: "priyanshub18",
  badge: "BACKEND & AI SYSTEMS • 4× INTERN (YC S26 & AMEX)",
  role: "Backend Engineer & AI Systems Developer",
  shortBio:
    "4× Production Intern across Decawork AI (YC S26), American Express, Interact AI & Examate. Building LLM agent gateways, async AI pipelines, and low-latency backend systems.",
  location: "India // IST",
  email: "priyanshubhardwaj658@gmail.com",
  phone: "+91-8954319014",
  resumeUrl: "/final-resume-with-all-interns.pdf",
  education: {
    institution: "National Institute of Technology (NIT), Jalandhar",
    degree: "B.Tech in Computer Science & Engineering",
    period: "2023 – 2027",
    cgpa: "9.52 / 10",
    rank: "Rank 2 of 1,200 (Top 0.2%)",
  },
  socials: [
    { label: "GitHub", href: "https://github.com/priyanshub18", handle: "github.com/priyanshub18" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/priyanshub18/", handle: "in/priyanshub18" },
    { label: "LeetCode", href: "https://leetcode.com/u/priyanshub18/", handle: "u/priyanshub18" },
    { label: "Resume PDF", href: "/final-resume-with-all-interns.pdf", handle: "final-resume.pdf" },
  ],
  achievements: [
    {
      rank: "YC S26",
      title: "Founding Engineer Intern",
      detail: "LLM agent gateway, WorkOS SSO & <10s kill-switch @ Decawork AI",
      year: "2026",
    },
    {
      rank: "$2.8M",
      title: "American Express Impact",
      detail: "60+ credit underwriting rules across Japan, Canada & Mexico",
      year: "2026",
    },
    {
      rank: "1ST / TOP 10",
      title: "CodeStorm & HackMol 6.0",
      detail: "1st Place GDSC CodeStorm & Top 10 of 250+ teams nationally",
      year: "2025",
    },
    {
      rank: "9.52 CGPA",
      title: "B.Tech CSE — NIT Jalandhar",
      detail: "Academic Rank 2 • GATE 2026 AIR 1129",
      year: "2023–27",
    },
  ] satisfies AchievementItem[],
  skills: [
    {
      label: "LANGUAGES",
      items: ["C++", "Java", "Python", "TypeScript", "JavaScript", "SQL", "C"],
    },
    {
      label: "BACKEND",
      items: ["Node.js", "Express.js", "FastAPI", "REST APIs", "WebSockets", "Socket.io", "SSE", "JWT", "WorkOS"],
    },
    {
      label: "AI / LLM",
      items: ["LLM Agents", "RAG", "pgvector", "Vector Embeddings", "Gemini API"],
    },
    {
      label: "DATA & CLOUD",
      items: ["PostgreSQL", "MongoDB", "DynamoDB", "Convex", "AWS S3", "Docker", "Linux"],
    },
    {
      label: "FRONTEND & TOOLS",
      items: ["React", "Next.js", "Remix", "TanStack Query", "Tailwind CSS", "Playwright", "Git"],
    },
  ] satisfies SkillGroup[],
};
