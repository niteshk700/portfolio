"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Moon,
  Search,
  Sun,
  UserPlus,
  Users,
} from "lucide-react";
import { ENCRYPTED_PART_VAULT } from "@/data/part-vault-encrypted";
import type { EncryptedVaultPayload } from "@/lib/phd-vault-crypto";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PartTimeThread {
  professor: string;
  institute: string;
  email: string;
  mode: string;
  status: string;
  whatMailSaid: string;
  nextAction: string;
}

interface PartVaultData {
  lastSynced: string;
  candidate: {
    name: string;
    designation: string;
    classification: string;
    education: string;
  };
  iits23: string[][];
  nits31: string[][];
  otherInstitutions: string[][];
  contactedProfs: string[][];
  uncontactedProfs: string[][];
  nitraDocs: string[][];
  partTimeThreads?: PartTimeThread[];
}

async function decryptPartVault(
  payload: EncryptedVaultPayload,
  passphrase: string
): Promise<PartVaultData> {
  const enc = new TextEncoder();
  const salt = Uint8Array.from(atob(payload.salt), (c) => c.charCodeAt(0));
  const iv = Uint8Array.from(atob(payload.iv), (c) => c.charCodeAt(0));
  const ct = Uint8Array.from(atob(payload.ciphertext), (c) => c.charCodeAt(0));

  const keyMat = await crypto.subtle.importKey(
    "raw",
    enc.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: payload.iterations, hash: "SHA-256" },
    keyMat,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
  return JSON.parse(new TextDecoder().decode(plain)) as PartVaultData;
}

const SESSION_KEY = "nitesh_part_vault_session_v1";

export default function PartVaultPage() {
  const [dark, setDark] = useState(false);
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [vault, setVault] = useState<PartVaultData | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [tab, setTab] = useState<
    "summary" | "mails" | "iits" | "nits" | "others" | "contacted" | "uncontacted" | "nitra"
  >("summary");
  const [search, setSearch] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const unlock = async (pass: string) => {
    setError(null);
    try {
      const data = await decryptPartVault(ENCRYPTED_PART_VAULT, pass);
      setVault(data);
      sessionStorage.setItem(SESSION_KEY, pass);
    } catch {
      setError("Invalid passphrase.");
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) void unlock(saved);
  }, []);

  const handleCopyAllForAi = async () => {
    if (!vault) return;
    const lines: string[] = [
      `# NITESH KUMAR — PART-TIME Ph.D. 2027 VAULT (Synced: ${vault.lastSynced})`,
      `- Name: ${vault.candidate.name}`,
      `- Designation: ${vault.candidate.designation}`,
      `- Classification: ${vault.candidate.classification}`,
      `- Education: ${vault.candidate.education}`,
      "",
      `## What Mail Said — Part-Time Threads (${vault.partTimeThreads?.length ?? 0})`,
      ...(vault.partTimeThreads ?? []).map(
        (t, i) => `${i + 1}. **${t.professor}** (${t.institute}, ${t.email}) [${t.mode}] — **${t.status}**\n   - Mail: ${t.whatMailSaid}\n   - Next: ${t.nextAction}`
      ),
      "",
      `## All 23 IITs (${vault.iits23.length})`,
      ...vault.iits23.map((r) => `- ${r.join(" | ")}`),
      "",
      `## All 31 NITs (${vault.nits31.length})`,
      ...vault.nits31.map((r) => `- ${r.join(" | ")}`),
      "",
      `## Other Public Institutions (${vault.otherInstitutions.length})`,
      ...vault.otherInstitutions.map((r) => `- ${r.join(" | ")}`),
      "",
      `## Uncontacted Professors (${vault.uncontactedProfs.length})`,
      ...vault.uncontactedProfs.map((r) => `- ${r.join(" | ")}`),
    ];
    await navigator.clipboard.writeText(lines.join("\n"));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2500);
  };

  if (!vault) {
    return (
      <main
        className={`min-h-screen flex items-center justify-center p-4 ${
          dark ? "bg-[#0B1320] text-slate-100" : "bg-gradient-to-br from-slate-100 via-white to-orange-50/40 text-slate-900"
        }`}
      >
        <Card className="w-full max-w-md border-border bg-card shadow-xl overflow-hidden">
          <div className="bg-[#0F172A] px-6 py-5 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-white">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold">Private Vault</h1>
                <p className="text-[11px] text-slate-300">AES-256-GCM Encrypted</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="rounded-full border border-slate-700 bg-slate-800/80 p-2 text-slate-200 hover:bg-slate-700"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
          <CardContent className="p-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void unlock(password);
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Vault Passphrase
                </label>
                <div className="relative">
                  <Input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your vault password..."
                    className="h-10 pr-10 text-sm"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {error && <p className="text-xs text-red-500">{error}</p>}
              <Button type="submit" className="w-full h-10 bg-orange-600 hover:bg-orange-500 text-white font-semibold">
                <Lock className="h-4 w-4 mr-2" /> Unlock Vault
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    );
  }

  const q = search.trim().toLowerCase();
  const matchRow = (row: string[]) => !q || row.some((cell) => cell.toLowerCase().includes(q));

  const navItems = [
    { id: "summary", label: "Executive Summary", count: 12, icon: LayoutDashboard },
    { id: "mails", label: "What Mail Said (PT)", count: (vault.partTimeThreads ?? []).length, icon: FileText },
    { id: "iits", label: "All 23 IITs", count: vault.iits23.length, icon: GraduationCap },
    { id: "nits", label: "All 31 NITs", count: vault.nits31.length, icon: Building2 },
    { id: "others", label: "Other Public Inst.", count: vault.otherInstitutions.length, icon: Layers },
    { id: "contacted", label: "FT → PT Conversion", count: vault.contactedProfs.filter((r) => r[7].includes("Full-Time")).length, icon: Users },
    { id: "uncontacted", label: "Uncontacted Profs", count: vault.uncontactedProfs.length, icon: UserPlus },
    { id: "nitra", label: "NITRA & Docs", count: vault.nitraDocs.length, icon: FileText },
  ] as const;

  return (
    <div className={`min-h-screen flex ${dark ? "bg-[#0B1320] text-slate-100" : "bg-[#F8FAFC] text-slate-900"}`}>
      {/* Dark Navy Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-slate-800 bg-[#0F172A] text-slate-100">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-white">Part-Time Vault</div>
            <div className="text-[11px] text-slate-400">2027 Ph.D. Strategy</div>
          </div>
        </div>
        <nav className="flex-1 px-2.5 py-3 space-y-1 text-xs font-medium">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition ${
                  active
                    ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${active ? "bg-white/20 text-white" : "bg-slate-800 text-slate-300"}`}>
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>
        <div className="border-t border-slate-800 p-3 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-600/20 text-orange-400 text-xs font-bold">
            NK
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{vault.candidate.name}</div>
            <div className="text-[10px] text-slate-400 truncate">NITRA Technical Campus</div>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-5">
          <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-border pb-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                Part-Time Ph.D. 2027 — Master Research Vault
              </h1>
              <p className="text-xs text-muted-foreground mt-1">
                {vault.candidate.designation} &nbsp;|&nbsp; {vault.candidate.education}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="text-[11px] gap-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                Synced: {vault.lastSynced}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                className={`h-8 text-xs gap-1.5 ${
                  copiedAll
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "border-orange-300 bg-orange-50 text-orange-700 hover:bg-orange-100 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300"
                }`}
                onClick={() => void handleCopyAllForAi()}
              >
                {copiedAll ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedAll ? "Copied!" : "Copy All for AI"}
              </Button>
              <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" onClick={() => setDark((d) => !d)}>
                {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="h-8 text-xs"
                onClick={() => {
                  sessionStorage.removeItem(SESSION_KEY);
                  setVault(null);
                  setPassword("");
                }}
              >
                <LogOut className="h-3.5 w-3.5 mr-1" /> Lock
              </Button>
            </div>
          </header>

          {/* Mobile Navigation */}
          <nav className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ${
                  tab === item.id ? "bg-orange-600 text-white" : "bg-card border border-border text-foreground"
                }`}
              >
                {item.label} ({item.count})
              </button>
            ))}
          </nav>

          {tab !== "summary" && (
            <div className="relative max-w-sm">
              <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by institute, professor, status..."
                className="pl-8 h-9 text-xs bg-card"
              />
            </div>
          )}

          {tab === "summary" && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-4">
                <Card className="border-border bg-card shadow-xs">
                  <CardHeader className="pb-2">
                    <CardDescription className="text-xs">IITs with PT/External</CardDescription>
                    <CardTitle className="text-2xl font-bold text-orange-500">23 / 23</CardTitle>
                  </CardHeader>
                  <CardContent className="text-[11px] text-muted-foreground">Priority 1: IIT Delhi, IIT Hyderabad</CardContent>
                </Card>
                <Card className="border-border bg-card shadow-xs">
                  <CardHeader className="pb-2">
                    <CardDescription className="text-xs">NITs with PT/Sponsored</CardDescription>
                    <CardTitle className="text-2xl font-bold text-emerald-500">31 / 31</CardTitle>
                  </CardHeader>
                  <CardContent className="text-[11px] text-muted-foreground">NIT Delhi = 0 yr exp w/ M.Tech!</CardContent>
                </Card>
                <Card className="border-border bg-card shadow-xs">
                  <CardHeader className="pb-2">
                    <CardDescription className="text-xs">Priority 1 Immediate (2027)</CardDescription>
                    <CardTitle className="text-2xl font-bold text-sky-500">6+ Inst.</CardTitle>
                  </CardHeader>
                  <CardContent className="text-[11px] text-muted-foreground">NITD, IIIT-D, IIIT-A, DTU, NSUT, MNNIT</CardContent>
                </Card>
                <Card className="border-border bg-card shadow-xs">
                  <CardHeader className="pb-2">
                    <CardDescription className="text-xs">Uncontacted TinyML Profs</CardDescription>
                    <CardTitle className="text-2xl font-bold">{vault.uncontactedProfs.length}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-[11px] text-muted-foreground">Verified faculty at IITs &amp; NITs</CardContent>
                </Card>
              </div>

              <Card className="border-border bg-card shadow-xs">
                <CardHeader>
                  <CardTitle className="text-base">Prof. Sateesh K. Peddoju (IIT Roorkee) — Special Audit</CardTitle>
                  <CardDescription className="text-xs">Recovered verbatim from Gmail (Nov 30 – Dec 11, 2026)</CardDescription>
                </CardHeader>
                <CardContent className="text-xs space-y-2 leading-relaxed">
                  <p><strong>What happened:</strong> On Dec 11, Prof. Peddoju noted Nitesh is currently ineligible for IITR Part-Time (P-ISERS) because overlapping M.Tech + Assistant Programmer service (June 2025 – June 2027) does not satisfy the 2-year post-M.Tech work experience rule.</p>
                  <p><strong>His advice:</strong> With UGC-NET, Nitesh is technically eligible for Full-Time Ph.D. after completing M.Tech in June 2027. For Part-Time at IITR, eligibility unlocks after 2 years of post-M.Tech Assistant Professor service at NITRA (or apply immediately to <strong>NIT Delhi, IIIT-Delhi, IIIT Allahabad, DTU, NSUT, MNNIT Allahabad</strong> in 2027).</p>
                </CardContent>
              </Card>
            </div>
          )}

          {tab === "mails" && (
            <div className="space-y-4">
              {(vault.partTimeThreads ?? [])
                .filter(
                  (m) =>
                    !q ||
                    m.professor.toLowerCase().includes(q) ||
                    m.institute.toLowerCase().includes(q) ||
                    m.whatMailSaid.toLowerCase().includes(q) ||
                    m.status.toLowerCase().includes(q)
                )
                .map((m) => (
                  <Card key={m.email + m.professor} className="border-border bg-card shadow-xs">
                    <CardHeader className="pb-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <CardTitle className="text-sm font-semibold">{m.professor}</CardTitle>
                          <CardDescription className="text-xs">
                            {m.institute} • <span className="font-mono text-sky-500">{m.email}</span>
                          </CardDescription>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <Badge variant="outline" className="text-[11px]">{m.mode}</Badge>
                          <Badge variant="secondary" className="text-[11px]">{m.status}</Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs">
                      <div className="rounded-lg border border-border bg-muted/40 p-3 leading-relaxed">
                        <span className="font-semibold text-foreground">What the Mail Said: </span>
                        <span className="text-muted-foreground">{m.whatMailSaid}</span>
                      </div>
                      <p>
                        <span className="font-semibold">Next Action: </span>
                        <span className="text-emerald-600 dark:text-emerald-400">{m.nextAction}</span>
                      </p>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}

          {tab === "iits" && (
            <Card className="border-border bg-card shadow-xs">
              <CardContent className="p-0">
                <Table className="text-xs">
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Institute</TableHead>
                      <TableHead>PT / External</TableHead>
                      <TableHead>NITRA Eligibility</TableHead>
                      <TableHead>Experience / Exam</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vault.iits23.filter(matchRow).map((r) => (
                      <TableRow key={r[0]}>
                        <TableCell className="font-semibold">{r[0]}</TableCell>
                        <TableCell>{r[1]}</TableCell>
                        <TableCell className="max-w-xs text-muted-foreground">{r[4]}</TableCell>
                        <TableCell className="max-w-xs text-muted-foreground">{r[6]}</TableCell>
                        <TableCell><Badge variant={r[8] === "Priority 1" ? "default" : "secondary"}>{r[8]}</Badge></TableCell>
                        <TableCell><Badge variant="outline">{r[9]}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {tab === "nits" && (
            <Card className="border-border bg-card shadow-xs">
              <CardContent className="p-0">
                <Table className="text-xs">
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Institute</TableHead>
                      <TableHead>PT / Sponsored</TableHead>
                      <TableHead>Experience &amp; NOC Rule</TableHead>
                      <TableHead>Exam / Interview</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vault.nits31.filter(matchRow).map((r) => (
                      <TableRow key={r[0]}>
                        <TableCell className="font-semibold">{r[0]}</TableCell>
                        <TableCell>{r[1]}</TableCell>
                        <TableCell className="max-w-xs text-muted-foreground">{r[2]}</TableCell>
                        <TableCell className="max-w-xs text-muted-foreground">{r[4]}</TableCell>
                        <TableCell><Badge variant={r[5] === "Priority 1" ? "default" : "secondary"}>{r[5]}</Badge></TableCell>
                        <TableCell><Badge variant="outline">{r[6]}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {tab === "others" && (
            <Card className="border-border bg-card shadow-xs">
              <CardContent className="p-0">
                <Table className="text-xs">
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Institution</TableHead>
                      <TableHead>Programme</TableHead>
                      <TableHead>Experience &amp; Employer Rule</TableHead>
                      <TableHead>Entrance Rule</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vault.otherInstitutions.filter(matchRow).map((r) => (
                      <TableRow key={r[0]}>
                        <TableCell className="font-semibold">{r[0]}</TableCell>
                        <TableCell>{r[1]}</TableCell>
                        <TableCell className="max-w-xs text-muted-foreground">{r[2]}</TableCell>
                        <TableCell className="max-w-xs text-muted-foreground">{r[4]}</TableCell>
                        <TableCell><Badge variant={r[5] === "Priority 1" ? "default" : "secondary"}>{r[5]}</Badge></TableCell>
                        <TableCell><Badge variant="outline">{r[6]}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {tab === "contacted" && (
            <Card className="border-border bg-card shadow-xs">
              <CardContent className="p-0">
                <Table className="text-xs">
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Professor</TableHead>
                      <TableHead>Institute</TableHead>
                      <TableHead>Mode</TableHead>
                      <TableHead>Response</TableHead>
                      <TableHead>Summary</TableHead>
                      <TableHead>Next Action / PT Conversion</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vault.contactedProfs.filter((r) => r[7].includes("Full-Time")).filter(matchRow).map((r) => (
                      <TableRow key={r[4] + r[7]}>
                        <TableCell className="font-semibold">{r[0]}<div className="font-mono text-[10px] text-sky-500">{r[4]}</div></TableCell>
                        <TableCell>{r[2]}</TableCell>
                        <TableCell><Badge variant="outline">{r[7]}</Badge></TableCell>
                        <TableCell><Badge variant="secondary">{r[8]}</Badge></TableCell>
                        <TableCell className="max-w-xs text-muted-foreground">{r[10]}</TableCell>
                        <TableCell className="max-w-xs">{r[11]}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {tab === "uncontacted" && (
            <Card className="border-border bg-card shadow-xs">
              <CardContent className="p-0">
                <Table className="text-xs">
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Professor</TableHead>
                      <TableHead>Institute</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Research Interests</TableHead>
                      <TableHead>Priority</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vault.uncontactedProfs.filter(matchRow).map((r) => (
                      <TableRow key={r[0] + r[2]}>
                        <TableCell className="font-semibold">{r[0]}<div className="text-[10px] text-muted-foreground">{r[1]}</div></TableCell>
                        <TableCell>{r[2]} ({r[3]})</TableCell>
                        <TableCell className="font-mono text-[11px] text-sky-500">{r[4]}</TableCell>
                        <TableCell className="max-w-xs text-muted-foreground">{r[5]}</TableCell>
                        <TableCell><Badge variant={r[6].includes("Priority 1") ? "default" : "secondary"}>{r[6]}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {tab === "nitra" && (
            <Card className="border-border bg-card shadow-xs">
              <CardHeader className="border-b border-border pb-3">
                <CardTitle className="text-sm">NITRA Technical Campus — Employer Classification &amp; 12 Required Documents</CardTitle>
                <CardDescription className="text-xs">{vault.candidate.classification}</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table className="text-xs">
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>#</TableHead>
                      <TableHead>Document / Requirement</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vault.nitraDocs.filter(matchRow).map((r) => (
                      <TableRow key={r[0]}>
                        <TableCell className="font-mono">{r[0]}</TableCell>
                        <TableCell className="font-semibold">{r[1]}</TableCell>
                        <TableCell><Badge variant="secondary">{r[2]}</Badge></TableCell>
                        <TableCell className="text-muted-foreground">{r[3]}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
