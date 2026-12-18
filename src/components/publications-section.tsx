"use client";

import { useState } from "react";
import { PUBLICATIONS, type Publication } from "@/data/portfolio";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Reveal } from "@/components/reveal";
import { BookOpen, Check, Copy, ExternalLink, FileDown } from "lucide-react";

type FilterType = "All" | "Journal" | "Preprint" | "Conferences";

function toBibtex(pub: Publication): string {
  const entryType =
    pub.category === "Journal"
      ? "article"
      : pub.category === "Preprint"
        ? "misc"
        : "inproceedings";
  const key = `kumar${pub.year}pub${pub.id}`;
  const lines = [
    `@${entryType}{${key},`,
    `  author = {Nitesh Kumar},`,
    `  title = {${pub.title}},`,
    `  ${pub.category === "Journal" ? "journal" : pub.category === "Preprint" ? "howpublished" : "booktitle"} = {${pub.venue}},`,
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
  const preprints = PUBLICATIONS.filter((p) => p.category === "Preprint");
  const conferences = PUBLICATIONS.filter(
    (p) => p.category !== "Journal" && p.category !== "Preprint"
  );

  const showPreprints = filter === "All" || filter === "Preprint";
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
      className="flex flex-col justify-between rounded-xl border border-border bg-card p-3.5 transition-all duration-300 hover:border-accent-foreground/40 sm:p-5"
    >
      <div>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <Badge
            variant={pub.category === "Journal" ? "default" : "secondary"}
            className="font-mono text-[11px]"
          >
            {pub.category}
          </Badge>
          <span className="font-mono text-[11px] text-muted-foreground">
            {pub.date}
          </span>
        </div>

        <h4 className="text-sm font-semibold leading-snug text-primary sm:text-base">
          [{pub.id}] {pub.title}
        </h4>

        <p className="mt-1 text-justify text-xs text-foreground/85 sm:text-sm">
          {pub.venue}
          {pub.volumeIssue ? `, ${pub.volumeIssue}` : ""}
          {pub.pages ? `, ${pub.pages}` : ""}
          {pub.isbn ? ` (ISBN: ${pub.isbn})` : ""}
        </p>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] font-medium sm:gap-4 sm:text-xs">
        {pub.doi && pub.doiUrl && (
          <a
            href={pub.doiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-accent-foreground hover:underline"
          >
            <span>DOI</span>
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
            <span>{pub.linkLabel ?? "View"}</span>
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
              <span className="text-emerald-600">Copied</span>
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
      className="border-b border-border bg-background py-7 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
                <BookOpen className="h-4 w-4" />
                <span>Academic Output</span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-primary sm:text-3xl">
                Publications &amp; Conference Contributions
              </h2>
            </div>

            <Tabs
              value={filter}
              onValueChange={(val) => setFilter(val as FilterType)}
            >
              <TabsList className="flex h-auto flex-wrap bg-secondary p-1 text-secondary-foreground">
                <TabsTrigger value="All" className="text-xs">
                  All ({PUBLICATIONS.length})
                </TabsTrigger>
                <TabsTrigger value="Journal" className="text-xs">
                  Journals ({journals.length})
                </TabsTrigger>
                <TabsTrigger value="Preprint" className="text-xs">
                  Preprints ({preprints.length})
                </TabsTrigger>
                <TabsTrigger value="Conferences" className="text-xs">
                  Conferences ({conferences.length})
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="space-y-5 sm:space-y-7">
            {showPreprints && preprints.length > 0 && (
              <div>
                <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:text-sm">
                  Preprints ({preprints.length})
                </h3>
                <ol className="grid gap-3 md:grid-cols-2 md:gap-4">
                  {preprints.map(renderItem)}
                </ol>
              </div>
            )}

            {showJournals && (
              <div>
                <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:text-sm">
                  Journal Publications ({journals.length})
                </h3>
                <ol className="grid gap-3 md:grid-cols-2 md:gap-4">
                  {journals.map(renderItem)}
                </ol>
              </div>
            )}

            {showConferences && (
              <div>
                <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:text-sm">
                  Conference Publications &amp; Presentations ({conferences.length})
                </h3>
                <ol className="grid gap-3 md:grid-cols-2 md:gap-4">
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
