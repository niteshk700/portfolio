"use client";

import { useState } from "react";
import { RESEARCH_PROJECTS, type ResearchProject } from "@/data/portfolio";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      className="border-b border-border bg-secondary/40 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                <FolderGit2 className="h-4 w-4" />
                <span>Applied Systems &amp; Studies</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                Research Projects
              </h2>
            </div>

            <Tabs
              value={filter}
              onValueChange={(val) => setFilter(val as ProjectFilter)}
            >
              <TabsList className="flex h-auto flex-wrap bg-card p-1 text-secondary-foreground border border-border">
                <TabsTrigger value="All">
                  All ({RESEARCH_PROJECTS.length})
                </TabsTrigger>
                <TabsTrigger value="Ongoing">Ongoing</TabsTrigger>
                <TabsTrigger value="Published">Published</TabsTrigger>
                <TabsTrigger value="Presented">Presented</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {filtered.map((proj) => (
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
  );
}
