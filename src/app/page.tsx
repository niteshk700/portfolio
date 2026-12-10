import Image from "next/image";
import { Navbar } from "@/components/navbar";
import { PublicationsSection } from "@/components/publications-section";
import { Reveal } from "@/components/reveal";
import { StackSection } from "@/components/stack-section";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  AWARDS,
  BASE_PATH,
  CURRENT_RESEARCH,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  RESEARCH_INTERESTS,
  RESEARCH_PROJECTS,
} from "@/data/portfolio";
import {
  ArrowUp,
  Award,
  Briefcase,
  Calendar,
  Code2,
  Compass,
  Download,
  ExternalLink,
  FlaskConical,
  FolderGit2,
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
        <section className="border-b border-border bg-background py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="space-y-4 min-w-0 lg:col-span-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1 text-xs font-medium text-primary">
                  <Award className="h-3.5 w-3.5 text-accent-foreground" />
                  <span>{PROFILE.ugcNet.title}</span>
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl lg:text-5xl">
                  {PROFILE.name}
                </h1>

                <p className="text-base font-semibold text-accent-foreground sm:text-lg">
                  {PROFILE.headline}
                </p>

                <p className="text-sm font-medium text-muted-foreground">
                  {PROFILE.subtitle}
                </p>

                <p className="max-w-2xl text-justify text-sm leading-relaxed text-foreground/90 sm:text-base">
                  {PROFILE.shortSummary}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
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

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <a
                    href={`${BASE_PATH}/Nitesh_Kumar_ATS_Resume.pdf`}
                    download="Nitesh_Kumar_ATS_Resume.pdf"
                    className={buttonVariants({
                      className: "transition-transform duration-200 hover:-translate-y-0.5",
                    })}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Academic CV (PDF)
                  </a>
                  <a
                    href={`${BASE_PATH}/Nitesh_Kumar_Academic_CV.docx`}
                    download="Nitesh_Kumar_Academic_CV.docx"
                    className={buttonVariants({
                      variant: "outline",
                      className: "transition-transform duration-200 hover:-translate-y-0.5",
                    })}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Academic CV (DOCX)
                  </a>
                  <a
                    href={PROFILE.scholar}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: "outline",
                      className: "transition-transform duration-200 hover:-translate-y-0.5",
                    })}
                  >
                    <GraduationCap className="mr-2 h-4 w-4" />
                    {PROFILE.scholarDisplay}
                    <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                  </a>
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: "outline",
                      className: "transition-transform duration-200 hover:-translate-y-0.5",
                    })}
                  >
                    <Code2 className="mr-2 h-4 w-4" />
                    GitHub
                    <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: "outline",
                      className: "transition-transform duration-200 hover:-translate-y-0.5",
                    })}
                  >
                    <Link2 className="mr-2 h-4 w-4" />
                    LinkedIn
                    <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex justify-center min-w-0 lg:col-span-4 lg:justify-end">
                <div className="relative w-56 overflow-hidden rounded-2xl border border-border bg-secondary p-2 shadow-sm transition-transform duration-300 hover:scale-[1.01] sm:w-64 lg:w-72">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl">
                    <Image
                      src={PROFILE.photo}
                      alt={`${PROFILE.name} — Computer Science Researcher`}
                      fill
                      priority
                      className="object-cover"
                      sizes="(max-width: 768px) 224px, 288px"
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
          className="border-b border-border bg-secondary/40 py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mb-6">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <User className="h-4 w-4" />
                  <span>Research Biography</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                  About Me
                </h2>
              </div>

              <div className="grid gap-8 lg:grid-cols-12">
                <div className="space-y-4 text-justify text-sm leading-relaxed text-foreground/90 sm:text-base lg:col-span-8">
                  {PROFILE.aboutParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>

                <Card className="h-fit border border-border bg-card shadow-xs lg:col-span-4">
                  <CardHeader className="pb-2">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-foreground">
                      National Qualification
                    </span>
                    <CardTitle className="text-base text-primary">
                      {PROFILE.ugcNet.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-foreground/85">
                    <p className="font-medium">{PROFILE.ugcNet.subject}</p>
                    <p className="text-justify text-xs text-muted-foreground">
                      {PROFILE.ugcNet.eligibility}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Badge className="font-mono text-xs">
                        {PROFILE.ugcNet.percentile}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-xs">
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
        <section className="border-b border-border bg-background py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mb-6">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <Compass className="h-4 w-4" />
                  <span>Doctoral Focus</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                  Research Interests
                </h2>
              </div>

              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {RESEARCH_INTERESTS.map((interest) => (
                  <li
                    key={interest}
                    className="rounded-lg border border-border bg-secondary/50 px-4 py-3.5 text-sm font-medium text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-foreground/40 hover:bg-secondary"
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
          className="border-b border-border bg-secondary/40 py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mb-6">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <FlaskConical className="h-4 w-4" />
                  <span>Active Investigation</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                    Current Research: {CURRENT_RESEARCH.title}
                  </h2>
                  <Badge className="font-mono text-xs">
                    {CURRENT_RESEARCH.status}
                  </Badge>
                </div>
              </div>

              <div className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
                      Research Motivation
                    </h3>
                    <p className="text-justify text-sm leading-relaxed text-foreground/90">
                      {CURRENT_RESEARCH.motivation}
                    </p>
                  </div>
                  <div>
                    <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
                      Problem Statement
                    </h3>
                    <p className="text-justify text-sm leading-relaxed text-foreground/90">
                      {CURRENT_RESEARCH.problemStatement}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
                      Research Objectives
                    </h3>
                    <ul className="list-disc space-y-1.5 pl-5 text-justify text-sm text-foreground/90">
                      {CURRENT_RESEARCH.objectives.map((obj) => (
                        <li key={obj}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
                      Research Questions
                    </h3>
                    <ul className="list-disc space-y-1.5 pl-5 text-justify text-sm text-foreground/90">
                      {CURRENT_RESEARCH.researchQuestions.map((rq) => (
                        <li key={rq}>{rq}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
                    Experimental Methodology &amp; Progress
                  </h3>
                  <ul className="list-disc space-y-1.5 pl-5 text-justify text-sm text-foreground/90">
                    {CURRENT_RESEARCH.methodology.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* PUBLICATIONS */}
        <PublicationsSection />

        {/* RESEARCH PROJECTS */}
        <section
          id="projects"
          className="border-b border-border bg-secondary/40 py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mb-6">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <FolderGit2 className="h-4 w-4" />
                  <span>Applied Systems &amp; Studies</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                  Research Projects
                </h2>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {RESEARCH_PROJECTS.map((proj) => (
                  <Card
                    key={proj.title}
                    className="flex flex-col justify-between border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-foreground/40 hover:shadow-sm"
                  >
                    <CardHeader className="pb-3">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <Badge
                          variant={
                            proj.status === "Ongoing" ? "default" : "secondary"
                          }
                          className="font-mono text-xs"
                        >
                          {proj.status}
                        </Badge>
                        <span className="font-mono text-xs text-muted-foreground">
                          {proj.period}
                        </span>
                      </div>
                      <CardTitle className="text-lg leading-snug text-primary">
                        {proj.title}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-2.5 pt-0 text-justify text-sm text-foreground/85">
                      <p>
                        <strong className="text-primary">Objective:</strong>{" "}
                        {proj.objective}
                      </p>
                      <p>
                        <strong className="text-primary">Methodology:</strong>{" "}
                        {proj.methodology}
                      </p>
                      <p>
                        <strong className="text-primary">Contribution:</strong>{" "}
                        {proj.contribution}
                      </p>
                      {proj.outcome && (
                        <p>
                          <strong className="text-primary">Outcome:</strong>{" "}
                          {proj.outcome}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {proj.technologies.map((tech) => (
                          <Badge
                            key={tech}
                            variant="outline"
                            className="font-mono text-xs"
                          >
                            {tech}
                          </Badge>
                        ))}
                      </div>

                      {proj.link && (
                        <div className="pt-1 text-left">
                          <a
                            href={proj.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-xs font-medium text-accent-foreground hover:underline"
                          >
                            <span>{proj.linkLabel ?? "View Reference"}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* EDUCATION */}
        <section
          id="education"
          className="border-b border-border bg-background py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mb-6">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <GraduationCap className="h-4 w-4" />
                  <span>Academic Background</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                  Education
                </h2>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                {EDUCATION.map((edu) => (
                  <Card
                    key={edu.degree}
                    className="border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-foreground/40 hover:shadow-sm"
                  >
                    <CardHeader className="pb-2">
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <CardTitle className="text-lg text-primary">
                          {edu.degree}
                        </CardTitle>
                        <Badge
                          variant="secondary"
                          className="w-fit font-mono text-xs"
                        >
                          <Calendar className="mr-1.5 h-3 w-3 text-accent-foreground" />
                          {edu.period}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium text-accent-foreground">
                        {edu.institution}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {edu.university}
                      </p>
                    </CardHeader>
                    {edu.thesisTitle && (
                      <CardContent className="pt-1">
                        <div className="rounded-md border-l-4 border-accent-foreground bg-secondary/60 p-3.5 text-sm">
                          <p className="font-semibold text-primary">
                            Thesis: {edu.thesisTitle}
                          </p>
                          {edu.thesisDescription && (
                            <p className="mt-1 text-justify text-foreground/85">
                              {edu.thesisDescription}
                            </p>
                          )}
                        </div>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ACADEMIC & PROFESSIONAL EXPERIENCE */}
        <section
          id="experience"
          className="border-b border-border bg-background py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mb-6">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <Briefcase className="h-4 w-4" />
                  <span>Teaching, Mentoring &amp; Engineering</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                  Academic &amp; Professional Experience
                </h2>
              </div>

              <div className="space-y-4">
                {EXPERIENCE.map((exp) => (
                  <Card
                    key={`${exp.role}-${exp.organization}`}
                    className="border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-foreground/40 hover:shadow-sm"
                  >
                    <CardHeader className="pb-2">
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <CardTitle className="text-lg text-primary">
                          {exp.role}
                        </CardTitle>
                        <Badge
                          variant="secondary"
                          className="w-fit font-mono text-xs"
                        >
                          <Calendar className="mr-1.5 h-3 w-3 text-accent-foreground" />
                          {exp.period}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium text-accent-foreground">
                        {exp.organization}
                      </p>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-justify text-sm leading-relaxed text-foreground/85">
                        {exp.summary}
                      </p>
                    </CardContent>
                  </Card>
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
          className="border-b border-border bg-background py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mb-6">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                  <Award className="h-4 w-4" />
                  <span>Recognition</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                  Awards &amp; Achievements
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {AWARDS.map((award) => (
                  <Card
                    key={award.title}
                    className="border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-foreground/40 hover:shadow-sm"
                  >
                    <CardHeader className="pb-2">
                      <span className="font-mono text-xs text-muted-foreground">
                        {award.date}
                      </span>
                      <CardTitle className="text-base leading-snug text-primary">
                        {award.title}
                      </CardTitle>
                      <p className="text-xs font-medium text-accent-foreground">
                        {award.issuer}
                      </p>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-justify text-sm leading-relaxed text-foreground/85">
                        {award.detail}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* CONTACT & RESEARCH COLLABORATION */}
        <footer id="contact" className="bg-secondary/40 py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <Card className="border border-border bg-card shadow-xs">
                <CardContent className="space-y-4 p-6 sm:p-8">
                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-primary sm:text-2xl">
                      Open to Ph.D. Opportunities, Research Collaborations and Academic Discussions
                    </h2>
                    <p className="max-w-2xl text-justify text-sm text-muted-foreground">
                      Available for doctoral research discussions, Edge AI / TinyML
                      benchmarking collaborations, and academic teaching inquiries.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className={buttonVariants({
                        className:
                          "transition-transform duration-200 hover:-translate-y-0.5",
                      })}
                    >
                      <Mail className="mr-2 h-4 w-4" />
                      {PROFILE.email}
                    </a>
                    <a
                      href={PROFILE.scholar}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        className:
                          "transition-transform duration-200 hover:-translate-y-0.5",
                      })}
                    >
                      <GraduationCap className="mr-2 h-4 w-4" />
                      {PROFILE.scholarDisplay}
                      <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                    </a>
                    <a
                      href={PROFILE.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        className:
                          "transition-transform duration-200 hover:-translate-y-0.5",
                      })}
                    >
                      <Link2 className="mr-2 h-4 w-4" />
                      LinkedIn
                      <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                    </a>
                    <a
                      href={PROFILE.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        className:
                          "transition-transform duration-200 hover:-translate-y-0.5",
                      })}
                    >
                      <Code2 className="mr-2 h-4 w-4" />
                      GitHub
                      <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                    </a>
                  </div>
                </CardContent>
              </Card>

              <div className="mt-8 flex flex-col items-center justify-between gap-4 text-xs text-muted-foreground sm:flex-row">
                <p>
                  &copy; 2026 {PROFILE.name} — {PROFILE.location}
                </p>
                <div className="flex items-center gap-4">
                  <span>Academic &amp; Research Profile • {PROFILE.websiteDisplay}</span>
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
