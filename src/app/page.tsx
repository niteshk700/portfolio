import Image from "next/image";
import { AccordionCard } from "@/components/accordion";
import { Navbar } from "@/components/navbar";
import { ProjectsSection } from "@/components/projects-section";
import { PublicationsSection } from "@/components/publications-section";
import { ResearchExplorer } from "@/components/research-explorer";
import { Reveal } from "@/components/reveal";
import { StackSection } from "@/components/stack-section";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AWARDS,
  BASE_PATH,
  CURRENT_RESEARCH,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  RESEARCH_INTERESTS,
} from "@/data/portfolio";
import {
  ArrowUp,
  Award,
  Briefcase,
  Code2,
  Compass,
  Download,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Link2,
  Mail,
  MapPin,
  User,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <Navbar />

      <main>
        {/* HOME / HERO */}
        <section className="border-b border-border bg-background py-8 sm:py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
              <div className="space-y-3 min-w-0 lg:col-span-8 sm:space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-[11px] font-medium text-primary sm:text-xs">
                  <Award className="h-3.5 w-3.5 text-accent-foreground" />
                  <span>{PROFILE.ugcNet.title}</span>
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-primary sm:text-4xl lg:text-5xl">
                  {PROFILE.name}
                </h1>

                <p className="text-sm font-semibold text-accent-foreground sm:text-lg">
                  {PROFILE.headline}
                </p>

                <p className="text-xs font-medium text-muted-foreground sm:text-sm">
                  {PROFILE.subtitle}
                </p>

                <p className="max-w-2xl text-justify text-xs leading-relaxed text-foreground/90 sm:text-base">
                  {PROFILE.shortSummary}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground sm:gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-accent-foreground" />
                    {PROFILE.location}
                  </span>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
                  >
                    <Mail className="h-3.5 w-3.5 text-accent-foreground" />
                    {PROFILE.email}
                  </a>
                </div>

                <div className="flex flex-wrap gap-2 pt-1 sm:gap-2.5 sm:pt-2">
                  <a
                    href={`${BASE_PATH}/Nitesh_Kumar_ATS_Resume.pdf`}
                    download="Nitesh_Kumar_ATS_Resume.pdf"
                    className={buttonVariants({
                      size: "sm",
                      className:
                        "transition-transform duration-200 hover:-translate-y-0.5 sm:h-9 sm:px-4",
                    })}
                  >
                    <Download className="mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    CV (PDF)
                  </a>
                  <a
                    href={`${BASE_PATH}/Nitesh_Kumar_Academic_CV.docx`}
                    download="Nitesh_Kumar_Academic_CV.docx"
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className:
                        "transition-transform duration-200 hover:-translate-y-0.5 sm:h-9 sm:px-4",
                    })}
                  >
                    <Download className="mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    CV (DOCX)
                  </a>
                  <a
                    href={PROFILE.scholar}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className:
                        "transition-transform duration-200 hover:-translate-y-0.5 sm:h-9 sm:px-4",
                    })}
                  >
                    <GraduationCap className="mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    Scholar
                    <ExternalLink className="ml-1 h-3 w-3" />
                  </a>
                  <a
                    href={PROFILE.orcid}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className:
                        "transition-transform duration-200 hover:-translate-y-0.5 sm:h-9 sm:px-4",
                    })}
                  >
                    <Compass className="mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    ORCID
                    <ExternalLink className="ml-1 h-3 w-3" />
                  </a>
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className:
                        "transition-transform duration-200 hover:-translate-y-0.5 sm:h-9 sm:px-4",
                    })}
                  >
                    <Code2 className="mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    GitHub
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className:
                        "transition-transform duration-200 hover:-translate-y-0.5 sm:h-9 sm:px-4",
                    })}
                  >
                    <Link2 className="mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    LinkedIn
                  </a>
                </div>
              </div>

              <div className="flex justify-center min-w-0 lg:col-span-4 lg:justify-end">
                <div className="relative w-40 overflow-hidden rounded-2xl border border-border bg-secondary p-1.5 shadow-sm transition-transform duration-300 hover:scale-[1.01] sm:w-56 lg:w-68">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl">
                    <Image
                      src={PROFILE.photo}
                      alt={`${PROFILE.name} — Computer Science Researcher`}
                      fill
                      priority
                      className="object-cover"
                      sizes="(max-width: 640px) 160px, (max-width: 1024px) 224px, 272px"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT ME */}
        <section
          id="about"
          className="border-b border-border bg-secondary/40 py-7 sm:py-12 lg:py-14"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <Reveal>
              <div className="mb-4 sm:mb-6">
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <User className="h-4 w-4" />
                  <span>Research Biography</span>
                </div>
                <h2 className="text-xl font-bold tracking-tight text-primary sm:text-3xl">
                  About Me
                </h2>
              </div>

              <div className="grid gap-5 lg:grid-cols-12 lg:gap-8">
                <div className="space-y-3 text-justify text-xs leading-relaxed text-foreground/90 sm:text-base lg:col-span-8">
                  <p>{PROFILE.aboutParagraphs[0]}</p>
                  <div className="hidden space-y-3 sm:block">
                    <p>{PROFILE.aboutParagraphs[1]}</p>
                    <p>{PROFILE.aboutParagraphs[2]}</p>
                  </div>
                  <div className="sm:hidden">
                    <AccordionCard title="Read full research biography & background">
                      <div className="space-y-2.5">
                        <p>{PROFILE.aboutParagraphs[1]}</p>
                        <p>{PROFILE.aboutParagraphs[2]}</p>
                      </div>
                    </AccordionCard>
                  </div>
                </div>

                <Card className="h-fit border border-border bg-card shadow-xs lg:col-span-4">
                  <CardHeader className="p-4 pb-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-foreground">
                      National Qualification
                    </span>
                    <CardTitle className="text-sm text-primary sm:text-base">
                      {PROFILE.ugcNet.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 p-4 pt-0 text-xs text-foreground/85 sm:text-sm">
                    <p className="font-medium">{PROFILE.ugcNet.subject}</p>
                    <p className="text-justify text-xs text-muted-foreground">
                      {PROFILE.ugcNet.eligibility}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Badge className="font-mono text-[11px]">
                        {PROFILE.ugcNet.percentile}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {PROFILE.ugcNet.agency}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </Reveal>
          </div>
        </section>

        {/* RESEARCH INTERESTS */}
        <section className="border-b border-border bg-background py-7 sm:py-12 lg:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <Reveal>
              <div className="mb-4 sm:mb-6">
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <Compass className="h-4 w-4" />
                  <span>Doctoral Focus</span>
                </div>
                <h2 className="text-xl font-bold tracking-tight text-primary sm:text-3xl">
                  Research Interests
                </h2>
              </div>

              <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                {RESEARCH_INTERESTS.map((interest) => (
                  <li
                    key={interest}
                    className="rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-xs font-medium text-primary transition-all duration-200 hover:border-accent-foreground/40 hover:bg-secondary sm:px-4 sm:py-3 sm:text-sm"
                  >
                    {interest}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* CURRENT RESEARCH */}
        <section
          id="research"
          className="border-b border-border bg-secondary/40 py-7 sm:py-12 lg:py-14"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <Reveal>
              <div className="mb-4 sm:mb-6">
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <FlaskConical className="h-4 w-4" />
                  <span>Active Investigation</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-bold tracking-tight text-primary sm:text-3xl">
                    Current Research: {CURRENT_RESEARCH.title}
                  </h2>
                  <Badge className="font-mono text-[11px]">
                    {CURRENT_RESEARCH.status}
                  </Badge>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2 md:gap-4">
                <AccordionCard
                  defaultOpen={true}
                  title="Research Motivation & Problem Statement"
                >
                  <div className="space-y-2.5">
                    <p>
                      <strong className="text-primary">Motivation:</strong>{" "}
                      {CURRENT_RESEARCH.motivation}
                    </p>
                    <p>
                      <strong className="text-primary">Problem Statement:</strong>{" "}
                      {CURRENT_RESEARCH.problemStatement}
                    </p>
                  </div>
                </AccordionCard>

                <AccordionCard
                  defaultOpen={false}
                  title="Research Objectives & Questions"
                >
                  <div className="space-y-3">
                    <div>
                      <p className="mb-1 font-semibold text-primary">
                        Objectives
                      </p>
                      <ul className="list-disc space-y-1 pl-4">
                        {CURRENT_RESEARCH.objectives.map((obj) => (
                          <li key={obj}>{obj}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="mb-1 font-semibold text-primary">
                        Research Questions
                      </p>
                      <ul className="list-disc space-y-1 pl-4">
                        {CURRENT_RESEARCH.researchQuestions.map((rq) => (
                          <li key={rq}>{rq}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </AccordionCard>
              </div>

              <div className="mt-3 sm:mt-4">
                <AccordionCard
                  defaultOpen={false}
                  title="Experimental Methodology & Current Progress"
                >
                  <ul className="list-disc space-y-1.5 pl-4">
                    {CURRENT_RESEARCH.methodology.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </AccordionCard>
              </div>

              <div className="mt-4 sm:mt-6">
                <ResearchExplorer />
              </div>
            </Reveal>
          </div>
        </section>

        {/* PUBLICATIONS */}
        <PublicationsSection />

        {/* RESEARCH PROJECTS */}
        <ProjectsSection />

        {/* EDUCATION */}
        <section
          id="education"
          className="border-b border-border bg-background py-7 sm:py-12 lg:py-14"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <Reveal>
              <div className="mb-4 sm:mb-6">
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <GraduationCap className="h-4 w-4" />
                  <span>Academic Background</span>
                </div>
                <h2 className="text-xl font-bold tracking-tight text-primary sm:text-3xl">
                  Education
                </h2>
              </div>

              <div className="grid gap-3 lg:grid-cols-2 lg:gap-5">
                {EDUCATION.map((edu, idx) => (
                  <AccordionCard
                    key={edu.degree}
                    defaultOpen={idx === 0}
                    badge={
                      <Badge variant="secondary" className="font-mono text-[11px]">
                        {edu.period}
                      </Badge>
                    }
                    title={edu.degree}
                    subtitle={`${edu.institution} • ${edu.university}`}
                  >
                    {edu.thesisTitle && (
                      <div className="rounded-md border-l-4 border-accent-foreground bg-secondary/60 p-3">
                        <p className="font-semibold text-primary">
                          Thesis: {edu.thesisTitle}
                        </p>
                        {edu.thesisDescription && (
                          <p className="mt-1 text-foreground/85">
                            {edu.thesisDescription}
                          </p>
                        )}
                      </div>
                    )}
                  </AccordionCard>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ACADEMIC & PROFESSIONAL EXPERIENCE */}
        <section
          id="experience"
          className="border-b border-border bg-background py-7 sm:py-12 lg:py-14"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <Reveal>
              <div className="mb-4 sm:mb-6">
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <Briefcase className="h-4 w-4" />
                  <span>Teaching, Mentoring &amp; Engineering</span>
                </div>
                <h2 className="text-xl font-bold tracking-tight text-primary sm:text-3xl">
                  Academic &amp; Professional Experience
                </h2>
              </div>

              <div className="grid gap-3 md:grid-cols-2 md:gap-4">
                {EXPERIENCE.map((exp, idx) => (
                  <AccordionCard
                    key={`${exp.role}-${exp.organization}`}
                    defaultOpen={idx === 0}
                    badge={
                      <Badge variant="secondary" className="font-mono text-[11px]">
                        {exp.period}
                      </Badge>
                    }
                    title={exp.role}
                    subtitle={exp.organization}
                  >
                    <p>{exp.summary}</p>
                  </AccordionCard>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* RESEARCH & TECHNICAL SKILLS */}
        <StackSection />

        {/* AWARDS & ACHIEVEMENTS */}
        <section
          id="awards"
          className="border-b border-border bg-background py-7 sm:py-12 lg:py-14"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <Reveal>
              <div className="mb-4 sm:mb-6">
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <Award className="h-4 w-4" />
                  <span>Recognition</span>
                </div>
                <h2 className="text-xl font-bold tracking-tight text-primary sm:text-3xl">
                  Awards &amp; Achievements
                </h2>
              </div>

              <div className="grid gap-3 md:grid-cols-2 md:gap-4">
                {AWARDS.map((award, idx) => (
                  <AccordionCard
                    key={award.title}
                    defaultOpen={idx === 0}
                    rightMeta={
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {award.date}
                      </span>
                    }
                    title={award.title}
                    subtitle={award.issuer}
                  >
                    <p>{award.detail}</p>
                  </AccordionCard>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* CONTACT & RESEARCH COLLABORATION */}
        <footer id="contact" className="bg-secondary/40 py-8 sm:py-12 lg:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <Reveal>
              <Card className="border border-border bg-card shadow-xs">
                <CardContent className="space-y-4 p-5 sm:p-8">
                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-primary sm:text-2xl">
                      Open to Ph.D. Opportunities, Research Collaborations and Academic Discussions
                    </h2>
                    <p className="max-w-2xl text-justify text-xs text-muted-foreground sm:text-sm">
                      Available for doctoral research discussions, Edge AI / TinyML
                      benchmarking collaborations, and academic teaching inquiries.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className={buttonVariants({
                        size: "sm",
                        className:
                          "transition-transform duration-200 hover:-translate-y-0.5 sm:h-9 sm:px-4",
                      })}
                    >
                      <Mail className="mr-1.5 h-4 w-4" />
                      {PROFILE.email}
                    </a>
                    <a
                      href={PROFILE.scholar}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                        className:
                          "transition-transform duration-200 hover:-translate-y-0.5 sm:h-9 sm:px-4",
                      })}
                    >
                      <GraduationCap className="mr-1.5 h-4 w-4" />
                      {PROFILE.scholarDisplay}
                    </a>
                    <a
                      href={PROFILE.orcid}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                        className:
                          "transition-transform duration-200 hover:-translate-y-0.5 sm:h-9 sm:px-4",
                      })}
                    >
                      <Compass className="mr-1.5 h-4 w-4" />
                      {PROFILE.orcidDisplay}
                    </a>
                    <a
                      href={PROFILE.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                        className:
                          "transition-transform duration-200 hover:-translate-y-0.5 sm:h-9 sm:px-4",
                      })}
                    >
                      <Link2 className="mr-1.5 h-4 w-4" />
                      LinkedIn
                    </a>
                    <a
                      href={PROFILE.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                        className:
                          "transition-transform duration-200 hover:-translate-y-0.5 sm:h-9 sm:px-4",
                      })}
                    >
                      <Code2 className="mr-1.5 h-4 w-4" />
                      GitHub
                    </a>
                  </div>
                </CardContent>
              </Card>

              <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
                <p>
                  &copy; 2026 {PROFILE.name} — {PROFILE.location}
                </p>
                <div className="flex items-center gap-4">
                  <span>Academic &amp; Research Profile • {PROFILE.websiteDisplay} • Last Updated: 11 Dec 2026, 12:55 PM IST</span>
                  <a
                    href="#"
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                    Top
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </footer>
      </main>
    </div>
  );
}
