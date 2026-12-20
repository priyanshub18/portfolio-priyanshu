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
    "CS @ NIT Jalandhar (9.52 CGPA, Rank 2/1,200). Building LLM agent gateways, async AI pipelines, and low-latency backend infrastructure.",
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
      rank: "AIR 1129",
      title: "GATE 2026 (CSE)",
      detail: "Top 0.6% among 200,000+ candidates",
      year: "2026",
    },
    {
      rank: "RANK 02",
      title: "NIT Jalandhar — 9.52 CGPA",
      detail: "9.96 SGPA in 3rd & 4th sem (top 0.2% of 1,200)",
      year: "2025",
    },
    {
      rank: "TOP 10",
      title: "HackMol 6.0 National Hackathon",
      detail: "250+ competing teams, NIT Jalandhar",
      year: "2025",
    },
    {
      rank: "1ST PLACE",
      title: "CodeStorm — GDSC Coding Comp",
      detail: "NIT Jalandhar",
      year: "2024",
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
