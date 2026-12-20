import type { Metadata } from "next";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import { EXPERIENCES, getExperienceBySlug } from "@/data/experience";

export function generateStaticParams() {
  return EXPERIENCES.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const exp = getExperienceBySlug(slug);
  if (!exp) return { title: "Experience Not Found" };
  return {
    title: `${exp.company} — Priyanshu Bhardwaj`,
    description: exp.summary,
  };
}

export default async function ExperienceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const exp = getExperienceBySlug(slug);
  if (!exp) notFound();

  const currentIdx = EXPERIENCES.findIndex((e) => e.slug === exp.slug);
  const nextExp = EXPERIENCES[(currentIdx + 1) % EXPERIENCES.length];

  return (
    <main className="relative z-10 min-h-screen pt-28 pb-24">
      <div className="mx-auto max-w-[1160px] px-6 md:px-10">
        <TransitionLink
          href="/#experience"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[#C5CBC0] transition-colors hover:text-[#D2FF00]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>BACK TO EXPERIENCE</span>
        </TransitionLink>

        <header className="mt-8 border-b border-white/12 pb-12">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.2em]">
            <span className="bg-[#D2FF00] px-2.5 py-1 font-bold text-[#090A0B]">
              {exp.companyTag}
            </span>
            <span className="text-[#C5CBC0]">{exp.period}</span>
            <span className="text-[#555A54]">{"//"}</span>
            <span className="inline-flex items-center gap-1.5 text-[#C5CBC0]">
              <MapPin className="h-3.5 w-3.5 text-[#D2FF00]" />
              <span>{exp.location}</span>
            </span>
          </div>

          <h1 className="mt-5 font-display text-[clamp(3.2rem,7.5vw,6rem)] leading-[0.88] font-extrabold text-white uppercase">
            {exp.company}
          </h1>
          <p className="mt-2 font-editorial text-3xl text-[#D2FF00] md:text-4xl">{exp.role}</p>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#E2E6DE] md:text-lg">
            {exp.summary}
          </p>

          <div className="mt-7 flex flex-wrap gap-2">
            {exp.stack.map((tech) => (
              <span
                key={tech}
                className="border border-white/15 bg-[#121416] px-3 py-1 font-mono text-xs font-medium text-white"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {exp.highlights.map((h) => (
              <div key={h.label} className="border border-white/12 bg-[#121416] p-5">
                <div className="font-mono text-[10px] tracking-[0.2em] text-[#989E95]">
                  {h.label}
                </div>
                <div className="mt-2 font-display text-3xl font-extrabold text-[#D2FF00]">
                  {h.value}
                </div>
              </div>
            ))}
          </div>
        </header>

        {/* Key Contributions */}
        <section className="py-14">
          <div className="mb-6 font-mono text-xs font-semibold tracking-[0.24em] text-[#D2FF00]">
            01 // WHAT I SHIPPED
          </div>
          <ul className="space-y-4">
            {exp.bullets.map((b) => (
              <li
                key={b}
                className="flex items-start gap-4 border border-white/12 bg-[#121416] p-6 text-sm leading-relaxed text-white md:text-base"
              >
                <span className="mt-2 h-2 w-2 shrink-0 bg-[#D2FF00]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Core Focus Areas */}
        <section className="border-t border-white/12 py-14">
          <div className="mb-6 font-mono text-xs font-semibold tracking-[0.24em] text-[#D2FF00]">
            02 // CORE FOCUS AREAS
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {exp.focusAreas.map((area, idx) => (
              <div
                key={area}
                className="flex items-center gap-4 border border-white/12 bg-[#121416] p-5"
              >
                <span className="font-mono text-xs font-bold text-[#D2FF00]">{`0${idx + 1}`}</span>
                <span className="font-display text-xl font-bold tracking-[0.02em] text-white uppercase">
                  {area}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Next Internship */}
        <section className="mt-6 border-t border-white/12 pt-10">
          <TransitionLink
            href={`/experience/${nextExp.slug}`}
            className="group flex items-center justify-between border border-white/15 bg-[#121416] p-7 transition-colors hover:border-[#D2FF00]"
          >
            <div>
              <div className="font-mono text-xs font-semibold tracking-[0.22em] text-[#D2FF00]">
                {`NEXT EXPERIENCE // ${nextExp.index}`}
              </div>
              <div className="mt-1.5 font-display text-4xl font-extrabold text-white uppercase group-hover:text-[#D2FF00]">
                {nextExp.company}
              </div>
              <div className="mt-1 font-mono text-xs text-[#C5CBC0]">{nextExp.role}</div>
            </div>
            <div className="flex h-12 w-12 items-center justify-center bg-[#D2FF00] text-[#090A0B]">
              <ArrowUpRight className="h-5 w-5" />
            </div>
          </TransitionLink>
        </section>
      </div>
    </main>
  );
}
