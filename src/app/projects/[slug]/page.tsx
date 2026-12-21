import type { Metadata } from "next";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink, GitBranch } from "lucide-react";
import { PROJECTS, getProjectBySlug } from "@/data/projects";

const PROJECT_ACCENTS = [
  { hex: "#00F5FF", secondary: "#A855F7", ink: "#07080D" },
  { hex: "#FF1E8A", secondary: "#FF9E00", ink: "#FFFFFF" },
] as const;

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: `${project.title} — Priyanshu Bhardwaj`,
    description: project.tagline,
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const currentIndex = PROJECTS.findIndex((p) => p.slug === project.slug);
  const nextIndex = (currentIndex + 1) % PROJECTS.length;
  const nextProject = PROJECTS[nextIndex];
  const accent = PROJECT_ACCENTS[currentIndex % PROJECT_ACCENTS.length];
  const nextAccent = PROJECT_ACCENTS[nextIndex % PROJECT_ACCENTS.length];

  return (
    <main className="relative z-10 min-h-screen pt-28 pb-24">
      <div className="mx-auto max-w-[1160px] px-6 md:px-10">
        <TransitionLink
          href="/#projects"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[#C8CEE0] transition-colors hover:text-[#00F5FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>BACK TO PROJECTS</span>
        </TransitionLink>

        <header className="mt-8 border-b border-white/12 pb-12">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.2em]">
            <span
              className="px-2.5 py-1 font-bold"
              style={{ backgroundColor: accent.hex, color: accent.ink }}
            >
              {`PROJECT ${project.index}`}
            </span>
            <span className="text-[#C8CEE0]">{project.category}</span>
            <span className="text-[#555A6E]">{"//"}</span>
            <span className="text-[#C8CEE0]">{project.year}</span>
          </div>

          <h1 className="mt-5 font-display text-[clamp(3.2rem,7.5vw,6rem)] leading-[0.88] font-extrabold text-white uppercase">
            {project.title}
          </h1>
          <p
            className="mt-2 font-editorial text-3xl md:text-4xl"
            style={{ color: accent.secondary }}
          >
            {project.subtitle}
          </p>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#E2E6F2] md:text-lg">
            {project.tagline}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="border border-white/15 bg-[#0E1019] px-3 py-1 font-mono text-xs font-medium text-white"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                style={{ backgroundColor: accent.hex, color: accent.ink }}
                className="btn-wipe inline-flex items-center gap-2 px-6 py-3.5 font-mono text-xs font-bold tracking-[0.16em] uppercase hover:text-[#07080D]"
              >
                <span>LIVE APP</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-white/20 bg-[#0E1019] px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:border-[#00F5FF] hover:text-[#00F5FF]"
              >
                <GitBranch className="h-3.5 w-3.5" />
                <span>GITHUB</span>
              </a>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {project.metrics.map((m) => (
              <div key={m.label} className="border border-white/12 bg-[#0E1019] p-5">
                <div className="font-mono text-[10px] tracking-[0.2em] text-[#949BB0]">
                  {m.label}
                </div>
                <div
                  className="mt-2 font-display text-3xl font-extrabold"
                  style={{ color: accent.hex }}
                >
                  {m.value}
                </div>
              </div>
            ))}
          </div>
        </header>

        {/* Highlights */}
        <section className="py-14">
          <div
            className="mb-6 font-mono text-xs font-semibold tracking-[0.24em]"
            style={{ color: accent.hex }}
          >
            01 // HIGHLIGHTS
          </div>
          <ul className="space-y-4">
            {project.bullets.map((item) => (
              <li
                key={item}
                className="flex items-start gap-4 border border-white/12 bg-[#0E1019] p-6 text-sm leading-relaxed text-white md:text-base"
              >
                <span
                  className="mt-2 h-2 w-2 shrink-0"
                  style={{ backgroundColor: accent.hex }}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Key Decisions */}
        <section className="border-t border-white/12 py-14">
          <div
            className="mb-6 font-mono text-xs font-semibold tracking-[0.24em]"
            style={{ color: accent.secondary }}
          >
            02 // ENGINEERING DECISIONS
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {project.decisions.map((d) => (
              <div key={d.challenge} className="border border-white/15 bg-[#0E1019] p-6">
                <div className="font-mono text-[10px] tracking-[0.2em] text-[#949BB0]">
                  CHALLENGE
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold text-white uppercase">
                  {d.challenge}
                </h2>
                <div
                  className="mt-5 border-l-2 pl-4"
                  style={{ borderColor: accent.hex }}
                >
                  <div
                    className="font-mono text-[10px] font-semibold tracking-[0.2em]"
                    style={{ color: accent.hex }}
                  >
                    SOLUTION
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#E2E6F2]">{d.solution}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Next Project */}
        <section className="mt-6 border-t border-white/12 pt-10">
          <TransitionLink
            href={`/projects/${nextProject.slug}`}
            className="group flex items-center justify-between border border-white/15 bg-[#0E1019] p-7 transition-colors hover:border-white/40"
          >
            <div>
              <div
                className="font-mono text-xs font-semibold tracking-[0.22em]"
                style={{ color: nextAccent.hex }}
              >
                {`NEXT PROJECT // ${nextProject.index}`}
              </div>
              <div className="mt-1.5 font-display text-4xl font-extrabold text-white uppercase">
                {nextProject.title}
              </div>
            </div>
            <div
              className="flex h-12 w-12 items-center justify-center transition-transform group-hover:translate-x-1"
              style={{ backgroundColor: nextAccent.hex, color: nextAccent.ink }}
            >
              <ArrowUpRight className="h-5 w-5" />
            </div>
          </TransitionLink>
        </section>
      </div>
    </main>
  );
}
