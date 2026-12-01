"use client";

import { useState } from "react";
import { PUBLICATIONS, type Publication } from "@/data/portfolio";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Calendar, ExternalLink, FileDown, FileText, MapPin } from "lucide-react";

type FilterType = "All" | "Conference" | "Journal";

export function PublicationsSection() {
  const [filter, setFilter] = useState<FilterType>("All");

  const filtered =
    filter === "All"
      ? PUBLICATIONS
      : PUBLICATIONS.filter((p) => p.type === filter);

  const conferenceCount = PUBLICATIONS.filter(
    (p) => p.type === "Conference"
  ).length;
  const journalCount = PUBLICATIONS.filter((p) => p.type === "Journal").length;

  return (
    <section id="publications" className="py-8 sm:py-10">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
            <BookOpen className="h-4 w-4" />
            <span>Research Output</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Publications &amp; Conference Presentations
          </h2>
        </div>

        <Tabs
          value={filter}
          onValueChange={(val) => setFilter(val as FilterType)}
        >
          <TabsList className="flex h-auto flex-wrap bg-secondary p-1 text-secondary-foreground">
            <TabsTrigger value="All">
              All ({PUBLICATIONS.length})
            </TabsTrigger>
            <TabsTrigger value="Conference">
              Conferences ({conferenceCount})
            </TabsTrigger>
            <TabsTrigger value="Journal">
              Journal ({journalCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((pub: Publication) => (
          <Card
            key={pub.id}
            className="flex flex-col justify-between border border-border bg-card transition-colors hover:border-primary"
          >
            <CardHeader className="pb-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Badge
                  variant={pub.type === "Journal" ? "default" : "secondary"}
                  className="font-mono text-xs"
                >
                  <FileText className="mr-1.5 h-3 w-3" />
                  {pub.type}
                </Badge>
                <span className="flex items-center gap-1.5 font-mono text-xs text-foreground/75">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  {pub.date}
                </span>
              </div>
              <CardTitle className="text-base leading-snug text-foreground">
                {pub.id}. {pub.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-0">
              <div className="flex items-start gap-2 text-sm text-foreground/80">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{pub.venue}</span>
              </div>
              {(pub.url || pub.pdfUrl) && (
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  {pub.url && (
                    <a
                      href={pub.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs font-medium text-primary hover:underline"
                    >
                      <span>{pub.linkLabel ?? "View Publication"}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {pub.pdfUrl && (
                    <a
                      href={pub.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs font-medium text-primary hover:underline"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      <span>Direct PDF</span>
                    </a>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
