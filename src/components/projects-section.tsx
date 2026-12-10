"use client";

import { useState } from "react";
import { RESEARCH_PROJECTS, type ResearchProject } from "@/data/portfolio";
import { AccordionCard } from "@/components/accordion";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Reveal } from "@/components/reveal";
import { ExternalLink, FolderGit2 } from "lucide-react";

type ProjectFilter = "All" | ResearchProject["status"];

export function ProjectsSection() {
  const [filter, setFilter] = useState<ProjectFilter>("All");

  const filtered =
    filter === "All"
      ? RESEARCH_PROJECTS
      : RESEARCH_PROJECTS.filter((p) => p.status === filter);

  return (
    <section
      id="projects"
      className="border-b border-border bg-secondary/40 py-7 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                <FolderGit2 className="h-4 w-4" />
                <span>Applied Systems &amp; Studies</span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-primary sm:text-3xl">
                Research Projects
              </h2>
            </div>

            <Tabs
              value={filter}
              onValueChange={(val) => setFilter(val as ProjectFilter)}
            >
              <TabsList className="flex h-auto flex-wrap border border-border bg-card p-1 text-secondary-foreground">
                <TabsTrigger value="All" className="text-xs">
                  All ({RESEARCH_PROJECTS.length})
                </TabsTrigger>
                <TabsTrigger value="Ongoing" className="text-xs">
                  Ongoing
                </TabsTrigger>
                <TabsTrigger value="Published" className="text-xs">
                  Published
                </TabsTrigger>
                <TabsTrigger value="Presented" className="text-xs">
                  Presented
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="grid gap-3 md:grid-cols-2 md:gap-4">
            {filtered.map((proj, idx) => (
              <AccordionCard
                key={proj.title}
                defaultOpen={idx === 0}
                badge={
                  <Badge
                    variant={
                      proj.status === "Ongoing" ? "default" : "secondary"
                    }
                    className="font-mono text-[11px]"
                  >
                    {proj.status}
                  </Badge>
                }
                rightMeta={
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {proj.period}
                  </span>
                }
                title={proj.title}
                subtitle={proj.technologies.slice(0, 4).join(" • ")}
              >
                <div className="space-y-2">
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
                        className="font-mono text-[11px]"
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
                </div>
              </AccordionCard>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
