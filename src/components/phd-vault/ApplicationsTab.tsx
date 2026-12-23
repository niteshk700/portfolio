"use client";

import React, { useMemo, useState } from "react";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Globe,
  LayoutGrid,
  List,
  MapPin,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { FormalAdmissionEntry } from "@/lib/phd-vault-crypto";

type CategoryFilter =
  | "all"
  | "linkedin"
  | "industry"
  | "phd"
  | "publication"
  | "other";

type StatusTone =
  | "submitted"
  | "replied"
  | "action"
  | "pending"
  | "rejected"
  | "skipped"
  | "other";

type StatusFilter = "all" | "submitted" | "active" | "action" | "closed";

interface ParsedApplication {
  original: FormalAdmissionEntry;
  org: string;
  role: string;
  location: string;
  channel: string;
  category: Exclude<CategoryFilter, "all">;
  tone: StatusTone;
}

const KNOWN_INDUSTRY =
  /\b(google|microsoft|meta|adobe|nvidia|ibm|apple|amazon|samsung|qualcomm|scale ai|mistral|databricks|perplexity|pangram|hud|phonic|goaly|cognizant|binance|nixtla|crewlia|jobgether|gabeo|simforge|roma|cogniify|academik|sunsys|sovenson|hiredbuddy|crossing hurdles|agentic loop|freedom property)\b/i;

const KNOWN_PUBLICATION =
  /\b(zenodo|elsevier|jsa|array|cictn|ieee|springer|preprint|journal|conference)\b/i;

const KNOWN_PHD =
  /\b(ph\.?d|doctoral|university|univ|iit|iiit|nit|iisc|iiser|tifr|cmi|jncasr|jnu|isi|harvard|rice|edinburgh|monash|kaust|ista|kit|chalmers|aalto|ugent|idlab|tu\/e|twente|mbzuai|rutgers|rochester|calgary|ohio state|umbc|columbia|toronto|waterloo|ubc|ethz|epfl|unsw|oist|ntu|nus|delft)\b/i;

function extractLocation(text: string): string {
  if (/singapore\s+remote/i.test(text)) return "Singapore (Remote)";
  if (/dubai\/uae\s+remote|uae\s+remote/i.test(text)) return "UAE (Remote)";
  if (/india\s+remote/i.test(text)) return "India (Remote)";
  if (/canada\s+remote/i.test(text)) return "Canada (Remote)";
  if (/uk\s+remote/i.test(text)) return "UK (Remote)";
  if (/us\s+remote|usa\s+remote/i.test(text)) return "USA (Remote)";
  if (/remote/i.test(text)) return "Remote";
  if (/\b(bengaluru|bangalore)\b/i.test(text)) return "Bengaluru, India";
  if (/\b(noida|delhi|ghaziabad)\b/i.test(text)) return "NCR, India";
  if (/\b(mumbai|pune|hyderabad|chennai|kolkata|dharwad|roorkee|kharagpur|india|iiser|iisc|iit|cmi|jncasr|tifr|jnu)\b/i.test(text))
    return "India";
  if (/\b(singapore|ntu|nus)\b/i.test(text)) return "Singapore";
  if (/\b(qatar|hbku|uae|dubai|mbzuai|kaust|saudi)\b/i.test(text)) return "Middle East";
  if (/\b(sweden|chalmers|kth|finland|aalto|belgium|ugent|netherlands|delft|twente|tu\/e|germany|kit|munich|austria|ista|switzerland|uk|edinburgh|europe)\b/i.test(text))
    return "Europe";
  if (/\b(canada|calgary|toronto|waterloo|ubc)\b/i.test(text)) return "Canada";
  if (/\b(usa|harvard|rice|rutgers|rochester|ohio state|umbc|houston|new brunswick)\b/i.test(text))
    return "USA";
  if (/\b(australia|monash|unsw|melbourne)\b/i.test(text)) return "Australia";
  if (/\b(japan|oist|tokyo|kyoto)\b/i.test(text)) return "Japan";
  return "Global / Online";
}

function getStatusTone(status: string): StatusTone {
  const s = status.toLowerCase();
  if (/reject|not progressed|declined/.test(s)) return "rejected";
  if (/skip|expired|archived|jrf required/.test(s)) return "skipped";
  if (/action|pending|awaiting|in progress|otp|pre-filled|docs upload|login pending|password|draft|lor/.test(s))
    return "action";
  if (/replied|interview|viva|invited|call|encouraged|exam:/.test(s)) return "replied";
  if (/submitted|published|confirmed|completed/.test(s)) return "submitted";
  if (/sent|inquiry|follow-up/.test(s)) return "pending";
  return "other";
}

function parseApplication(entry: FormalAdmissionEntry): ParsedApplication {
  const full = `${entry.institute} ${entry.reference} ${entry.details}`;
  const isLinkedIn = /linkedin/i.test(entry.reference) || /via linkedin/i.test(entry.institute);

  let org = entry.institute.trim();
  let role = "";

  // Split "Company — Role (Location)"
  if (org.includes(" — ")) {
    const parts = org.split(" — ");
    org = parts[0].trim();
    role = parts.slice(1).join(" — ").trim();
  } else if (/\(([^)]+)\)\s*$/.test(org)) {
    const m = org.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    if (m) {
      org = m[1].trim();
      const inside = m[2].trim();
      if (!/^(via linkedin|india|usa|canada|uk|germany|sweden|belgium|finland|qatar|japan|australia|singapore|uae)/i.test(inside)) {
        role = inside;
      } else if (/via linkedin/i.test(inside)) {
        role = "Easy Apply Role (see details)";
      }
    }
  }

  // Strip trailing location qualifiers from role for cleaner badge display
  if (role) {
    role = role
      .replace(/\s*\((India|UAE|Dubai\/UAE|Singapore|Canada|UK|US|USA)\s+Remote\)\s*$/i, "")
      .replace(/,\s*(India|UAE|Dubai\/UAE|Singapore|Canada|UK|US|USA)\s+Remote\)\s*$/i, ")")
      .trim();
  }

  if (!role) {
    if (isLinkedIn) role = "Software / AI Role";
    else if (KNOWN_PUBLICATION.test(full)) role = "Research Manuscript / Preprint";
    else if (/fellowship|fellow/i.test(full)) role = "Research Fellowship";
    else if (/intern/i.test(full)) role = "Research / Tech Internship";
    else if (/ph\.?d|doctoral/i.test(full)) role = "Ph.D. Applicant";
    else role = "Application";
  }

  let category: Exclude<CategoryFilter, "all"> = "other";
  if (isLinkedIn) category = "linkedin";
  else if (KNOWN_PUBLICATION.test(entry.institute)) category = "publication";
  else if (KNOWN_PHD.test(entry.institute)) category = "phd";
  else if (KNOWN_INDUSTRY.test(entry.institute)) category = "industry";
  else if (/intern|engineer|developer|researcher|fellow/i.test(full)) category = "industry";

  const location = extractLocation(full);
  const channel = isLinkedIn
    ? "LinkedIn Easy Apply"
    : entry.reference || "Direct Portal";
  const tone = getStatusTone(entry.status);

  return {
    original: entry,
    org,
    role,
    location,
    channel,
    category,
    tone,
  };
}

function toneBadgeClass(tone: StatusTone): string {
  switch (tone) {
    case "submitted":
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
    case "replied":
      return "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30";
    case "action":
      return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";
    case "rejected":
      return "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30";
    case "skipped":
      return "bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30";
    default:
      return "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30";
  }
}

function categoryMeta(cat: Exclude<CategoryFilter, "all">) {
  switch (cat) {
    case "linkedin":
      return { label: "LinkedIn Remote", className: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/25" };
    case "industry":
      return { label: "Industry Role", className: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25" };
    case "phd":
      return { label: "Ph.D. Portal", className: "bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/25" };
    case "publication":
      return { label: "Publication", className: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25" };
    default:
      return { label: "Other", className: "bg-muted text-muted-foreground border-border" };
  }
}

export function ApplicationsTab({
  entries,
  dark,
}: {
  entries: FormalAdmissionEntry[];
  dark: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const parsed = useMemo(() => entries.map(parseApplication), [entries]);

  const counts = useMemo(() => {
    const byCat: Record<CategoryFilter, number> = {
      all: parsed.length,
      linkedin: 0,
      industry: 0,
      phd: 0,
      publication: 0,
      other: 0,
    };
    let submitted = 0;
    let action = 0;
    let replied = 0;
    let closed = 0;
    const regionCounts = new Map<string, number>();

    for (const p of parsed) {
      byCat[p.category] += 1;
      if (p.tone === "submitted") submitted += 1;
      else if (p.tone === "action") action += 1;
      else if (p.tone === "replied") replied += 1;
      else if (p.tone === "rejected" || p.tone === "skipped") closed += 1;
      regionCounts.set(p.location, (regionCounts.get(p.location) ?? 0) + 1);
    }

    const regions = Array.from(regionCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return { byCat, submitted, action, replied, closed, regions };
  }, [parsed]);

  const roleBreakdown = useMemo(() => {
    const buckets = [
      { label: "AI / ML Engineer", re: /\b(ai|ml|machine learning|generative|llm|applied ai|model training|cortex|tabular)\b/i },
      { label: "Full-Stack / SWE", re: /\b(full[- ]?stack|software developer|junior engineer|scenario)\b/i },
      { label: "Research / Intern", re: /\b(researcher|research|intern|fellow|top talent)\b/i },
      { label: "Ph.D. Program", re: /\b(ph\.?d|doctoral)\b/i },
    ];
    return buckets.map((b) => ({
      label: b.label,
      count: parsed.filter((p) => b.re.test(`${p.role} ${p.original.institute}`)).length,
    }));
  }, [parsed]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parsed.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (regionFilter !== "all" && p.location !== regionFilter) return false;
      if (statusFilter === "submitted" && p.tone !== "submitted") return false;
      if (statusFilter === "active" && p.tone !== "replied" && p.tone !== "pending") return false;
      if (statusFilter === "action" && p.tone !== "action") return false;
      if (statusFilter === "closed" && p.tone !== "rejected" && p.tone !== "skipped") return false;
      if (!q) return true;
      return (
        p.org.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.channel.toLowerCase().includes(q) ||
        p.original.status.toLowerCase().includes(q) ||
        p.original.details.toLowerCase().includes(q) ||
        p.original.date.toLowerCase().includes(q)
      );
    });
  }, [parsed, query, category, statusFilter, regionFilter]);

  return (
    <div className="space-y-4">
      {/* KPI Summary Cards */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-5">
        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Total Tracked</span>
              <FileText className="h-3.5 w-3.5 text-orange-500" />
            </div>
            <div className="mt-1 text-2xl font-bold tracking-tight">{counts.byCat.all}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">
              {counts.byCat.linkedin} LinkedIn • {counts.byCat.phd} Ph.D.
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Jobs &amp; Remote</span>
              <Briefcase className="h-3.5 w-3.5 text-blue-500" />
            </div>
            <div className="mt-1 text-2xl font-bold tracking-tight">
              {counts.byCat.linkedin + counts.byCat.industry}
            </div>
            <div className="text-[10px] text-muted-foreground mt-0.5">
              {counts.byCat.linkedin} Easy Apply • {counts.byCat.industry} Direct
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Submitted</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            </div>
            <div className="mt-1 text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
              {counts.submitted}
            </div>
            <div className="text-[10px] text-muted-foreground mt-0.5">
              {counts.replied} replied / interview
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Action Needed</span>
              <Clock className="h-3.5 w-3.5 text-amber-500" />
            </div>
            <div className="mt-1 text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
              {counts.action}
            </div>
            <div className="text-[10px] text-muted-foreground mt-0.5">
              Pending docs / login / LOR
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs col-span-2 lg:col-span-1">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Rejected / Skipped</span>
              <XCircle className="h-3.5 w-3.5 text-rose-500" />
            </div>
            <div className="mt-1 text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400">
              {counts.closed}
            </div>
            <div className="text-[10px] text-muted-foreground mt-0.5">
              Closed or fee-skipped
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Role Focus Summary Strip */}
      <Card className="border-border bg-card shadow-xs">
        <CardContent className="p-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground mr-1">
            <Sparkles className="h-3.5 w-3.5 text-orange-500" />
            Role Focus:
          </span>
          {roleBreakdown.map((rb) => (
            <span
              key={rb.label}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-[11px]"
            >
              <span className="font-medium">{rb.label}</span>
              <span className="rounded-full bg-background px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                {rb.count}
              </span>
            </span>
          ))}
        </CardContent>
      </Card>

      {/* Filter & Search Toolbar */}
      <Card className="border-border bg-card shadow-xs">
        <CardContent className="p-3.5 space-y-3">
          <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search company, role, location, status, or reference..."
                className={`w-full rounded-lg border pl-9 pr-3 py-1.5 text-xs outline-none transition ${
                  dark
                    ? "border-slate-700 bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:border-orange-500"
                    : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-orange-500"
                }`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs outline-none ${
                  dark
                    ? "border-slate-700 bg-slate-900 text-slate-100"
                    : "border-slate-300 bg-white text-slate-900"
                }`}
              >
                <option value="all">All Locations</option>
                {counts.regions.map(([loc, cnt]) => (
                  <option key={loc} value={loc}>
                    {loc} ({cnt})
                  </option>
                ))}
              </select>

              <div className="inline-flex rounded-lg border border-border overflow-hidden">
                <button
                  onClick={() => setViewMode("table")}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium transition ${
                    viewMode === "table"
                      ? "bg-orange-600 text-white"
                      : "bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  Table
                </button>
                <button
                  onClick={() => setViewMode("cards")}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium transition ${
                    viewMode === "cards"
                      ? "bg-orange-600 text-white"
                      : "bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Cards
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: `All (${counts.byCat.all})` },
                { id: "linkedin", label: `LinkedIn Remote (${counts.byCat.linkedin})` },
                { id: "industry", label: `Industry (${counts.byCat.industry})` },
                { id: "phd", label: `Ph.D. Portals (${counts.byCat.phd})` },
                { id: "publication", label: `Publications (${counts.byCat.publication})` },
              ] as { id: CategoryFilter; label: string }[]
            ).map((pill) => (
              <button
                key={pill.id}
                onClick={() => setCategory(pill.id)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  category === pill.id
                    ? "border-orange-500 bg-orange-600 text-white"
                    : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                {pill.label}
              </button>
            ))}

            <span className="mx-1 text-border hidden sm:inline">|</span>

            {(
              [
                { id: "all", label: "Any Status" },
                { id: "submitted", label: `Submitted (${counts.submitted})` },
                { id: "active", label: `Replied / Interview (${counts.replied})` },
                { id: "action", label: `Action (${counts.action})` },
                { id: "closed", label: `Rejected / Skipped (${counts.closed})` },
              ] as { id: StatusFilter; label: string }[]
            ).map((pill) => (
              <button
                key={pill.id}
                onClick={() => setStatusFilter(pill.id)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  statusFilter === pill.id
                    ? "border-sky-500 bg-sky-600 text-white"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Content: Table or Cards */}
      {filtered.length === 0 ? (
        <Card className="border-border bg-card shadow-xs">
          <CardContent className="py-10 text-center text-xs text-muted-foreground">
            No applications match the current filters.
          </CardContent>
        </Card>
      ) : viewMode === "table" ? (
        <Card className="border-border bg-card shadow-xs overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border py-3 px-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Building2 className="h-4 w-4 text-orange-500" />
              Applications List ({filtered.length})
            </CardTitle>
            <span className="text-[11px] text-muted-foreground">
              Click any row for full details
            </span>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table className="text-xs">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-10">#</TableHead>
                  <TableHead>Company / Institute</TableHead>
                  <TableHead>Role Applied</TableHead>
                  <TableHead>Location / Mode</TableHead>
                  <TableHead>Channel / Ref</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-8" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p, idx) => {
                  const key = `${p.original.institute}-${p.original.reference}-${idx}`;
                  const isOpen = expandedKey === key;
                  const cat = categoryMeta(p.category);
                  return (
                    <React.Fragment key={key}>
                      <TableRow
                        onClick={() => setExpandedKey(isOpen ? null : key)}
                        className="cursor-pointer hover:bg-muted/40 transition-colors"
                      >
                        <TableCell className="font-mono text-[11px] text-muted-foreground">
                          {idx + 1}
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold text-foreground">{p.org}</div>
                          <div className="mt-0.5">
                            <span
                              className={`inline-flex items-center rounded border px-1.5 py-0.2 text-[9.5px] font-medium ${cat.className}`}
                            >
                              {cat.label}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[230px]">
                          <div className="font-medium text-foreground/90">{p.role}</div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                            {p.location.includes("Remote") ? (
                              <Globe className="h-3 w-3 text-emerald-500 shrink-0" />
                            ) : (
                              <MapPin className="h-3 w-3 text-orange-500 shrink-0" />
                            )}
                            {p.location}
                          </span>
                        </TableCell>
                        <TableCell className="max-w-[180px] truncate font-mono text-[10.5px] text-muted-foreground">
                          {p.channel}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-[11px] text-muted-foreground">
                          {p.original.date}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-[10.5px] whitespace-nowrap ${toneBadgeClass(p.tone)}`}
                          >
                            {p.original.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </TableCell>
                      </TableRow>
                      {isOpen && (
                        <TableRow className="bg-muted/25">
                          <TableCell colSpan={8} className="py-3 px-4">
                            <div className="grid gap-2 sm:grid-cols-3 text-xs">
                              <div className="sm:col-span-2">
                                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                                  Details &amp; Notes
                                </div>
                                <p className="leading-relaxed text-foreground/90">
                                  {p.original.details}
                                </p>
                              </div>
                              <div className="space-y-1.5 border-t sm:border-t-0 sm:border-l border-border pt-2 sm:pt-0 sm:pl-4">
                                <div>
                                  <span className="text-[10px] uppercase text-muted-foreground block">
                                    Full Title
                                  </span>
                                  <span className="font-medium">{p.original.institute}</span>
                                </div>
                                <div>
                                  <span className="text-[10px] uppercase text-muted-foreground block">
                                    Reference / Channel
                                  </span>
                                  <code className="font-mono text-[11px] break-all">
                                    {p.original.reference}
                                  </code>
                                </div>
                                <div>
                                  <span className="text-[10px] uppercase text-muted-foreground block">
                                    Date Logged
                                  </span>
                                  <span>{p.original.date}</span>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {filtered.map((p, idx) => {
            const cat = categoryMeta(p.category);
            return (
              <Card
                key={`${p.original.institute}-${p.original.reference}-${idx}`}
                className="border-border bg-card shadow-xs hover:border-orange-500/40 transition-colors"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-sm font-semibold leading-snug">
                        {p.org}
                      </CardTitle>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium ${cat.className}`}
                        >
                          {cat.label}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded border border-border bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                          <MapPin className="h-2.5 w-2.5" />
                          {p.location}
                        </span>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-[10.5px] shrink-0 ${toneBadgeClass(p.tone)}`}
                    >
                      {p.original.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 rounded-md bg-muted/40 px-2.5 py-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                    <span className="font-medium text-foreground">{p.role}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span>{p.original.date}</span>
                    <code className="font-mono text-[10.5px] truncate max-w-[220px]">
                      {p.channel}
                    </code>
                  </div>
                  <p className="text-[11.5px] leading-relaxed text-card-foreground/85 pt-0.5">
                    {p.original.details}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
