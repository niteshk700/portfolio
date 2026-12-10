"use client";

import { useState } from "react";
import { PUBLICATIONS, type Publication } from "@/data/portfolio";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Reveal } from "@/components/reveal";
import { BookOpen, Check, Copy, ExternalLink, FileDown } from "lucide-react";

type FilterType = "All" | "Journal" | "Conferences";

function toBibtex(pub: Publication): string {
  const entryType = pub.category === "Journal" ? "article" : "inproceedings";
  const key = `kumar${pub.year}pub${pub.id}`;
  const lines = [
    `@${entryType}{${key},`,
    `  author = {Nitesh Kumar},`,
    `  title = {${pub.title}},`,
    `  ${pub.category === "Journal" ? "journal" : "booktitle"} = {${pub.venue}},`,
    `  year = {${pub.year}},`,
  ];
  if (pub.volumeIssue) lines.push(`  note = {${pub.volumeIssue}},`);
  if (pub.pages) lines.push(`  pages = {${pub.pages}},`);
  if (pub.doi) lines.push(`  doi = {${pub.doi}},`);
  if (pub.isbn) lines.push(`  isbn = {${pub.isbn}},`);
  lines.push("}");
  return lines.join("\n");
}

export function PublicationsSection() {
  const [filter, setFilter] = useState<FilterType>("All");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const journals = PUBLICATIONS.filter((p) => p.category === "Journal");
  const conferences = PUBLICATIONS.filter((p) => p.category !== "Journal");

  const showJournals = filter === "All" || filter === "Journal";
  const showConferences = filter === "All" || filter === "Conferences";

  const handleCopyBibtex = async (pub: Publication) => {
    try {
      await navigator.clipboard.writeText(toBibtex(pub));
      setCopiedId(pub.id);
      setTimeout(() => setCopiedId((prev) => (prev === pub.id ? null : prev)), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const renderItem = (pub: Publication) => (
    <li
      key={pub.id}
      className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-foreground/40 hover:shadow-sm"
    >
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <Badge
            variant={pub.category === "Journal" ? "default" : "secondary"}
            className="font-mono text-xs"
          >
            {pub.category}
          </Badge>
          <span className="font-mono text-xs text-muted-foreground">
            {pub.date}
          </span>
        </div>

        <h4 className="text-base font-semibold leading-snug text-primary">
          [{pub.id}] {pub.title}
        </h4>

        <p className="mt-1.5 text-justify text-sm text-foreground/85">
          {pub.venue}
          {pub.volumeIssue ? `, ${pub.volumeIssue}` : ""}
          {pub.pages ? `, ${pub.pages}` : ""}
          {pub.isbn ? ` (ISBN: ${pub.isbn})` : ""}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium">
        {pub.doi && pub.doiUrl && (
          <a
            href={pub.doiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-accent-foreground hover:underline"
          >
            <span>DOI: {pub.doi}</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
        {pub.url && (
          <a
            href={pub.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-accent-foreground hover:underline"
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
            className="inline-flex items-center gap-1 font-mono text-accent-foreground hover:underline"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>PDF</span>
          </a>
        )}
        <button
          type="button"
          onClick={() => void handleCopyBibtex(pub)}
          className="inline-flex items-center gap-1 font-mono text-muted-foreground transition-colors hover:text-primary"
        >
          {copiedId === pub.id ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-emerald-600">Copied BibTeX</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>BibTeX</span>
            </>
          )}
        </button>
      </div>
    </li>
  );

  return (
    <section
      id="publications"
      className="border-b border-border bg-background py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                <BookOpen className="h-4 w-4" />
                <span>Academic Output</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                Publications &amp; Conference Contributions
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
                <TabsTrigger value="Journal">
                  Journals ({journals.length})
                </TabsTrigger>
                <TabsTrigger value="Conferences">
                  Conferences ({conferences.length})
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="space-y-8">
            {showJournals && (
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Journal Publications ({journals.length})
                </h3>
                <ol className="grid gap-4 md:grid-cols-2">
                  {journals.map(renderItem)}
                </ol>
              </div>
            )}

            {showConferences && (
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Conference Publications &amp; Presentations ({conferences.length})
                </h3>
                <ol className="grid gap-4 md:grid-cols-2">
                  {conferences.map(renderItem)}
                </ol>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
