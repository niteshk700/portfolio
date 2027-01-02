"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Award,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  GitBranch,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Moon,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldCheck,
  Sun,
  Users,
  X,
} from "lucide-react";
import { ENCRYPTED_PHD_VAULT } from "@/data/phd-vault-encrypted";
import { ENCRYPTED_PART_VAULT } from "@/data/part-vault-encrypted";
import {
  decryptVault,
  type InstituteEntry,
  type PhdVaultData,
  type ProfessorEntry,
} from "@/lib/phd-vault-crypto";
import { PartTimeVaultSection, type PartVaultData } from "@/components/phd-vault/PartTimeVaultSection";
import { DashboardInsights } from "@/components/phd-vault/DashboardInsights";
import { ApplicationsTab } from "@/components/phd-vault/ApplicationsTab";
import { DirectoryTab } from "@/components/phd-vault/DirectoryTab";
import { ForeignTab } from "@/components/phd-vault/ForeignTab";
import { GateSection } from "@/components/phd-vault/GateSection";
import { LorsTab } from "@/components/phd-vault/LorsTab";
import { ProfessorModal } from "@/components/phd-vault/ProfessorModal";
import { UgcNetSection } from "@/components/phd-vault/UgcNetSection";
import { MtechCalendarSection } from "@/components/phd-vault/MtechCalendarSection";
import { CareerPlanSection } from "@/components/phd-vault/CareerPlanSection";
import { getSelectionProbability } from "@/components/phd-vault/vault-helpers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const STORAGE_DATA_KEY = "nitesh_phd_vault_edits_v1";
const STORAGE_GUARD_KEY = "nitesh_phd_vault_guard_v1";
const STORAGE_THEME_KEY = "nitesh_phd_vault_theme_v1";
const SESSION_PASS_KEY = "nitesh_phd_vault_session_v1";

interface BruteForceGuard {
  failures: number;
  lockedUntil: number;
}

type ThemeMode = "light" | "dark";

const PIPELINE_STAGES = [
  { id: 0, label: "Researching", short: "Researching" },
  { id: 1, label: "Contacted", short: "Contacted" },
  { id: 2, label: "Response Received", short: "Response Received" },
  { id: 3, label: "Active Discussion", short: "Active Discussion" },
  { id: 4, label: "Application Submitted", short: "Application Submitted" },
  { id: 5, label: "Interview / Decision", short: "Interview / Decision" },
] as const;

function getInstituteStage(inst: InstituteEntry): number {
  const combined = `${inst.status} ${inst.response} ${inst.nextFollowUp}`.toLowerCase();
  if (
    combined.includes("interview") ||
    combined.includes("viva") ||
    combined.includes("3:00 pm") ||
    combined.includes("3 pm") ||
    combined.includes("offer")
  ) {
    return 5;
  }
  if (
    combined.includes("submitted") ||
    combined.includes("applied") ||
    combined.includes("freezed") ||
    combined.includes("pg-262702")
  ) {
    return 4;
  }
  if (
    inst.priority === "urgent" ||
    inst.priority === "active" ||
    combined.includes("meet") ||
    combined.includes("chat") ||
    combined.includes("call")
  ) {
    return 3;
  }
  if (
    inst.priority === "warm" ||
    combined.includes("replied") ||
    combined.includes("vacant") ||
    combined.includes("forwarded") ||
    combined.includes("encouraged")
  ) {
    return 2;
  }
  if (inst.priority === "contacted" || inst.dateContacted.trim() !== "") {
    return 1;
  }
  return 0;
}

function formatLastUpdated(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  });
}

function getCardAccentBorder(priority: InstituteEntry["priority"], stage: number): string {
  if (priority === "urgent") return "border-l-4 border-l-rose-500";
  if (stage >= 4 || priority === "active") return "border-l-4 border-l-emerald-500";
  if (priority === "warm") return "border-l-4 border-l-amber-500";
  return "border-l-4 border-l-sky-500";
}

function getBadgeClass(priority: InstituteEntry["priority"], dark: boolean) {
  if (dark) {
    switch (priority) {
      case "urgent":
        return "bg-red-500/15 text-red-300 border-red-500/30";
      case "active":
        return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
      case "warm":
        return "bg-amber-500/15 text-amber-300 border-amber-500/30";
      case "contacted":
        return "bg-sky-500/15 text-sky-300 border-sky-500/30";
      default:
        return "bg-zinc-800 text-zinc-400 border-zinc-700";
    }
  }
  switch (priority) {
    case "urgent":
      return "bg-red-50 text-red-700 border-red-200";
    case "active":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "warm":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "contacted":
      return "bg-sky-50 text-sky-700 border-sky-200";
    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
}

function getInstituteMode(inst: InstituteEntry): "both" | "full_time" | "part_time" | "none" {
  if (inst.priority === "pending") return "none";
  const hasPartTime =
    inst.rank === 3 ||
    inst.rank === 8 ||
    inst.rank === 30 ||
    inst.status.toLowerCase().includes("part-time");
  const hasFullTime =
    [1, 3, 4, 5, 8, 10, 15, 16, 22].includes(inst.rank) &&
    !inst.status.toLowerCase().includes("part-time");
  if (hasFullTime && hasPartTime) return "both";
  if (hasPartTime) return "part_time";
  return "full_time";
}

function getModeBadge(mode: ReturnType<typeof getInstituteMode>, dark: boolean) {
  switch (mode) {
    case "both":
      return {
        label: "Full + Part-Time",
        cls: dark
          ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
          : "bg-purple-50 text-purple-700 border-purple-200",
      };
    case "part_time":
      return {
        label: "Part-Time",
        cls: dark
          ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
          : "bg-indigo-50 text-indigo-700 border-indigo-200",
      };
    case "full_time":
      return {
        label: "Full-Time",
        cls: dark
          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
          : "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    default:
      return null;
  }
}

export default function PhdVaultPage() {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guard, setGuard] = useState<BruteForceGuard>({
    failures: 0,
    lockedUntil: 0,
  });
  const [now, setNow] = useState(() => Date.now());

  const [vault, setVault] = useState<PhdVaultData | null>(null);
  const [partVault, setPartVault] = useState<PartVaultData | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "highlights" | "calendar" | "career" | "directory" | "institutes" | "professors" | "part_time" | "foreign" | "admissions" | "mailed" | "lors" | "gate" | "ugc_net"
  >("highlights");
  const [search, setSearch] = useState("");
  const [instFilter, setInstFilter] = useState<
    "all" | "full_time" | "part_time" | "contacted" | "not_contacted"
  >("all");
  const [profFilter, setProfFilter] = useState<"all" | "replied" | "awaiting">(
    "all"
  );
  const [expandedLeadRank, setExpandedLeadRank] = useState<number | null>(1);
  const [ptFilter, setPtFilter] = useState<
    "all" | "replied" | "awaiting" | "bounced"
  >("all");
  const [editingRank, setEditingRank] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<InstituteEntry | null>(null);
  const [pipelineStage, setPipelineStage] = useState<number | null>(null);
  const [selectedProf, setSelectedProf] = useState<{
    prof: ProfessorEntry;
    track: "Full-Time Ph.D." | "Part-Time Ph.D.";
  } | null>(null);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(STORAGE_THEME_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
      }

      const rawGuard = localStorage.getItem(STORAGE_GUARD_KEY);
      if (rawGuard) {
        setGuard(JSON.parse(rawGuard) as BruteForceGuard);
      }
      const savedPass = sessionStorage.getItem(SESSION_PASS_KEY);
      if (savedPass) {
        void attemptUnlock(savedPass, true);
      }
    } catch {
      // Ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    if (guard.lockedUntil <= Date.now()) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [guard.lockedUntil]);

  useEffect(() => {
    if (editingRank === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setEditingRank(null);
        setEditDraft(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editingRank]);

  function toggleTheme() {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, next);
    } catch {
      // Ignore
    }
  }

  const dark = theme === "dark";
  const lockSecondsLeft = Math.max(
    0,
    Math.ceil((guard.lockedUntil - now) / 1000)
  );

  async function attemptUnlock(passToTry: string, silent = false) {
    if (honeypot.trim() !== "") {
      setError("Automated submission blocked.");
      return;
    }
    if (guard.lockedUntil > Date.now()) {
      setError(`Too many failed attempts. Try again in ${lockSecondsLeft}s.`);
      return;
    }
    if (!passToTry) {
      if (!silent) setError("Enter your vault password.");
      return;
    }

    setUnlocking(true);
    if (!silent) setError(null);
    try {
      const decrypted = await decryptVault(ENCRYPTED_PHD_VAULT, passToTry);
      try {
        const decryptedPart = (await decryptVault(ENCRYPTED_PART_VAULT, passToTry)) as unknown as PartVaultData;
        setPartVault(decryptedPart);
      } catch {
        setPartVault(null);
      }
      const resetGuard: BruteForceGuard = { failures: 0, lockedUntil: 0 };
      setGuard(resetGuard);
      localStorage.setItem(STORAGE_GUARD_KEY, JSON.stringify(resetGuard));
      sessionStorage.setItem(SESSION_PASS_KEY, passToTry);

      const savedEdits = localStorage.getItem(STORAGE_DATA_KEY);
      if (savedEdits) {
        try {
          const parsed = JSON.parse(savedEdits) as PhdVaultData;
          const serverTime = new Date(decrypted.lastSynced).getTime();
          const localTime = new Date(parsed.lastSynced).getTime();
          if (Number.isFinite(serverTime) && (!Number.isFinite(localTime) || serverTime > localTime)) {
            localStorage.removeItem(STORAGE_DATA_KEY);
            setVault(decrypted);
          } else {
            setVault(parsed);
          }
        } catch {
          setVault(decrypted);
        }
      } else {
        setVault(decrypted);
      }
      setPassword("");
    } catch {
      if (!silent) {
        const nextFailures = guard.failures + 1;
        const cooldownMs =
          nextFailures >= 3
            ? Math.min(300_000, 15_000 * Math.pow(2, nextFailures - 3))
            : 0;
        const nextGuard: BruteForceGuard = {
          failures: nextFailures,
          lockedUntil: cooldownMs ? Date.now() + cooldownMs : 0,
        };
        setGuard(nextGuard);
        setNow(Date.now());
        localStorage.setItem(STORAGE_GUARD_KEY, JSON.stringify(nextGuard));
        setError(
          cooldownMs
            ? `Wrong password. Locked for ${Math.ceil(cooldownMs / 1000)}s.`
            : `Wrong password (${nextFailures}/3 attempts before cooldown).`
        );
      } else {
        sessionStorage.removeItem(SESSION_PASS_KEY);
      }
    } finally {
      setUnlocking(false);
    }
  }

  function handleLock() {
    sessionStorage.removeItem(SESSION_PASS_KEY);
    setVault(null);
    setPassword("");
    setEditingRank(null);
    setEditDraft(null);
  }

  function persistVault(next: PhdVaultData) {
    setVault(next);
    try {
      localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }

  async function handleResetToSynced() {
    const pass = sessionStorage.getItem(SESSION_PASS_KEY);
    if (!pass) return;
    localStorage.removeItem(STORAGE_DATA_KEY);
    const fresh = await decryptVault(ENCRYPTED_PHD_VAULT, pass);
    setVault(fresh);
    setEditingRank(null);
    setEditDraft(null);
  }

  function handleExportJson() {
    if (!vault) return;
    const blob = new Blob([JSON.stringify(vault, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nitesh-phd-tracker-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopyAllForAi() {
    if (!vault) return;
    const lines: string[] = [
      `# NITESH KUMAR — Ph.D. VAULT FULL CONTEXT (Synced: ${vault.lastSynced})`,
      `- Name: ${vault.candidate.name} | Email: ${vault.candidate.email} | Phone: ${vault.candidate.phone}`,
      `- Profile: ${vault.candidate.profile}`,
      `- Research Area: ${vault.candidate.researchArea}`,
      "",
      `## Applications & Portals (${vault.formalAdmissions.length})`,
      ...vault.formalAdmissions.map(
        (a, i) => `${i + 1}. **${a.institute}** (${a.date}) — [${a.status}] | Ref: ${a.reference} | ${a.details}`
      ),
      "",
      `## Indian Institutes (${vault.institutes.length})`,
      ...vault.institutes.map(
        (inst) => `- #${inst.rank} **${inst.institute}** (${inst.shortName}, ${inst.city}) — ${inst.status} | Faculty: ${inst.faculty} | Response: ${inst.response} | Next: ${inst.nextFollowUp}`
      ),
      "",
      `## Full-Time Professors (${vault.professors.length})`,
      ...vault.professors.map(
        (p) => `- **${p.professor}** (${p.institute}, ${p.dept}, ${p.email}) — ${p.status} | Sent: ${p.dateSent} | ${p.summary}`
      ),
      "",
      `## Part-Time Professors (${vault.partTimeProfessors?.length ?? 0})`,
      ...(vault.partTimeProfessors ?? []).map(
        (p) => `- **${p.professor}** (${p.institute}, ${p.dept}, ${p.email}) — ${p.status} | Sent: ${p.dateSent} | ${p.summary}`
      ),
      "",
      `## Foreign Outreach (${vault.foreignOutreach?.length ?? 0})`,
      ...(vault.foreignOutreach ?? []).map(
        (f) => `- **${f.professor}** (${f.university}, ${f.country}, ${f.email}) — ${f.status} | Focus: ${f.focus}`
      ),
      ...(partVault
        ? [
            "",
            `## Part-Time Research Vault — What Mail Said (${partVault.partTimeThreads?.length ?? 0})`,
            ...(partVault.partTimeThreads ?? []).map(
              (t, i) => `${i + 1}. **${t.professor}** (${t.institute}, ${t.email}) [${t.mode}] — **${t.status}** | ${t.whatMailSaid} | Next: ${t.nextAction}`
            ),
            "",
            `## All 23 IITs Part-Time Eligibility (${partVault.iits23.length})`,
            ...partVault.iits23.map((r) => `- ${r.join(" | ")}`),
            "",
            `## All 31 NITs Part-Time Eligibility (${partVault.nits31.length})`,
            ...partVault.nits31.map((r) => `- ${r.join(" | ")}`),
            "",
            `## Other Public Institutions (${partVault.otherInstitutions.length})`,
            ...partVault.otherInstitutions.map((r) => `- ${r.join(" | ")}`),
            "",
            `## Uncontacted Professors (${partVault.uncontactedProfs.length})`,
            ...partVault.uncontactedProfs.map((r) => `- ${r.join(" | ")}`),
          ]
        : []),
    ];
    await navigator.clipboard.writeText(lines.join("\n"));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2500);
  }

  function startEditing(entry: InstituteEntry) {
    setEditingRank(entry.rank);
    setEditDraft({ ...entry });
  }

  function saveEdit() {
    if (!vault || !editDraft) return;
    const updatedInstitutes = vault.institutes
      .map((item) => (item.rank === editDraft.rank ? editDraft : item))
      .sort((a, b) => a.rank - b.rank);
    persistVault({
      ...vault,
      lastSynced: new Date().toISOString(),
      institutes: updatedInstitutes,
    });
    setEditingRank(null);
    setEditDraft(null);
  }

  const activeLeads = useMemo(() => {
    if (!vault) return [];
    return [...vault.institutes]
      .filter((i) => ["urgent", "active", "warm"].includes(i.priority))
      .sort((a, b) => a.rank - b.rank);
  }, [vault]);

  const filteredInstitutes = useMemo(() => {
    if (!vault) return [];
    const q = search.trim().toLowerCase();
    return [...vault.institutes]
      .sort((a, b) => a.rank - b.rank)
      .filter((item) => {
        const mode = getInstituteMode(item);
        if (instFilter === "full_time" && mode !== "full_time" && mode !== "both") {
          return false;
        }
        if (instFilter === "part_time" && mode !== "part_time" && mode !== "both") {
          return false;
        }
        if (instFilter === "contacted" && item.priority === "pending") {
          return false;
        }
        if (instFilter === "not_contacted" && item.priority !== "pending") {
          return false;
        }
        if (!q) return true;
        return (
          item.institute.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          item.faculty.toLowerCase().includes(q) ||
          item.status.toLowerCase().includes(q) ||
          item.response.toLowerCase().includes(q)
        );
      });
  }, [vault, search, instFilter]);

  const filteredProfessors = useMemo(() => {
    if (!vault) return [];
    const q = search.trim().toLowerCase();
    return [...vault.professors]
      .sort((a, b) => a.nirfRank - b.nirfRank || a.id - b.id)
      .filter((prof) => {
        if (profFilter === "replied" && !prof.replied) return false;
        if (profFilter === "awaiting" && prof.replied) return false;
        if (!q) return true;
        return (
          prof.professor.toLowerCase().includes(q) ||
          prof.institute.toLowerCase().includes(q) ||
          prof.email.toLowerCase().includes(q) ||
          prof.summary.toLowerCase().includes(q)
        );
      });
  }, [vault, search, profFilter]);

  const filteredPartTime = useMemo(() => {
    if (!vault?.partTimeProfessors) return [];
    const q = search.trim().toLowerCase();
    return [...vault.partTimeProfessors]
      .sort((a, b) => (a.nirfRank || 999) - (b.nirfRank || 999) || a.id - b.id)
      .filter((prof) => {
      if (ptFilter === "replied" && !prof.replied) return false;
      if (ptFilter === "bounced" && !prof.bounced) return false;
      if (ptFilter === "awaiting" && (prof.replied || prof.bounced)) return false;
      if (!q) return true;
      return (
        prof.professor.toLowerCase().includes(q) ||
        prof.institute.toLowerCase().includes(q) ||
        prof.email.toLowerCase().includes(q) ||
        prof.summary.toLowerCase().includes(q)
      );
    });
  }, [vault, search, ptFilter]);

  const stats = useMemo(() => {
    if (!vault) return null;
    const contactedInst = vault.institutes.filter(
      (i) => i.priority !== "pending"
    ).length;
    const activeWarm = vault.institutes.filter((i) =>
      ["urgent", "active", "warm"].includes(i.priority)
    ).length;
    const replies = vault.professors.filter((p) => p.replied).length;
    const ptList = vault.partTimeProfessors ?? [];
    const ptReplies = ptList.filter((p) => p.replied).length;
    const ptDelivered = ptList.filter((p) => !p.bounced).length;
    return {
      totalInst: vault.institutes.length,
      contactedInst,
      activeWarm,
      totalProfs: vault.professors.length,
      replies,
      totalPartTime: ptList.length,
      ptReplies,
      ptDelivered,
    };
  }, [vault]);

  // LOCKED VIEW
  if (!vault) {
    return (
      <main
        className={`min-h-screen flex items-center justify-center p-4 transition-colors ${
          dark
            ? "bg-[#0B1320] text-slate-100"
            : "bg-gradient-to-br from-slate-100 via-white to-orange-50/40 text-slate-900"
        }`}
      >
        <Card className="w-full max-w-md border-border bg-card shadow-xl overflow-hidden">
          <div className="bg-[#0F172A] px-6 py-5 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight">Private Vault</h1>
                <p className="text-[11px] text-slate-300">
                  AES-256-GCM Encrypted
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-full border border-slate-700 bg-slate-800/80 p-2 text-slate-200 hover:bg-slate-700 transition"
              title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <CardContent className="p-6 space-y-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void attemptUnlock(password);
              }}
              className="space-y-4"
              autoComplete="off"
            >
              {/* Honeypot against automated bots */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="website_url">Website</label>
                <input
                  id="website_url"
                  name="website_url"
                  type="text"
                  tabIndex={-1}
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="vault-password" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Vault Passphrase
                </label>
                <div className="relative">
                  <Input
                    id="vault-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your vault password..."
                    disabled={unlocking || lockSecondsLeft > 0}
                    className="h-10 pr-10 text-sm"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-300">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={unlocking || lockSecondsLeft > 0}
                className="w-full h-10 bg-orange-600 hover:bg-orange-500 text-white font-semibold"
              >
                <Lock className="h-4 w-4 mr-2" />
                {unlocking
                  ? "Unlocking..."
                  : lockSecondsLeft > 0
                    ? `Locked (${lockSecondsLeft}s)`
                    : "Unlock Academic Vault"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    );
  }

  // UNLOCKED VIEW
  const pipelineCounts = PIPELINE_STAGES.map(
    (st) => vault.institutes.filter((inst) => getInstituteStage(inst) === st.id).length
  );

  const visibleActiveLeads = activeLeads.filter((lead) => {
    const matchStage = pipelineStage === null || getInstituteStage(lead) === pipelineStage;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      lead.institute.toLowerCase().includes(q) ||
      lead.shortName.toLowerCase().includes(q) ||
      lead.faculty.toLowerCase().includes(q) ||
      lead.response.toLowerCase().includes(q) ||
      lead.status.toLowerCase().includes(q);
    return matchStage && matchSearch;
  });

  const isMailedEntry = (item: { reference?: string; status?: string }) => {
    const s = (item.status || "").toLowerCase();
    const r = (item.reference || "").toLowerCase();
    return (
      s.includes("inquiry sent") ||
      s.includes("bounced") ||
      s.includes("delivered") ||
      (r.includes("@") && !s.includes("rejected"))
    );
  };

  const mailedEntries = (vault.formalAdmissions ?? []).filter(isMailedEntry);
  const formalPortalEntries = (vault.formalAdmissions ?? []).filter((item) => !isMailedEntry(item));

  return (
    <div
      className={`min-h-screen lg:h-screen lg:overflow-hidden flex transition-colors print:block print:bg-white print:text-black ${
        dark ? "bg-[#0B1320] text-slate-100" : "bg-[#F8FAFC] text-slate-900"
      }`}
    >
      {/* Left CRM Sidebar (Always Dark Navy like reference) */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:h-screen lg:sticky lg:top-0 border-r border-slate-800 bg-[#0F172A] text-slate-100 print:hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white shadow-xs">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight leading-tight text-white">Academic Vault</div>
            <div className="text-[11px] text-slate-400">
              UGC-NET • GATE • Ph.D.
            </div>
          </div>
        </div>

        {/* 3-Track Quick Switcher */}
        <div className="px-3 pt-3 pb-1 grid grid-cols-3 gap-1">
          {[
            { id: "ugc_net", label: "NET" },
            { id: "gate", label: "GATE" },
            { id: "highlights", label: "Ph.D." },
          ].map((track) => {
            const isTrackActive =
              track.id === "ugc_net"
                ? activeTab === "ugc_net"
                : track.id === "gate"
                  ? activeTab === "gate"
                  : activeTab !== "ugc_net" && activeTab !== "gate";
            return (
              <button
                key={track.id}
                onClick={() => {
                  setActiveTab(track.id as typeof activeTab);
                  setPipelineStage(null);
                }}
                className={`rounded-md py-1.5 text-[11px] font-semibold transition ${
                  isTrackActive
                    ? "bg-orange-600 text-white"
                    : "bg-slate-800/80 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {track.label}
              </button>
            );
          })}
        </div>

        <nav className="flex-1 px-2.5 py-2 space-y-1 text-xs font-medium overflow-y-auto">
          <div className="pt-1 pb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Planning &amp; Calendar
          </div>
          {[
            { id: "highlights", label: "Dashboard", count: visibleActiveLeads.length, icon: LayoutDashboard },
            { id: "calendar", label: "M.Tech Calendar", count: "Jan–Oct", icon: Calendar },
            { id: "career", label: "Career & PT Matrix", count: "6 Inst", icon: Briefcase },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as typeof activeTab);
                  setPipelineStage(null);
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition ${
                  active
                    ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? "text-white" : "text-slate-400"}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${active ? "bg-white/20 text-white" : "bg-slate-800 text-slate-300"}`}>
                  {item.count}
                </span>
              </button>
            );
          })}

          <div className="pt-3 pb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Exams
          </div>
          {[
            { id: "ugc_net", label: "UGC-NET & JRF", count: "92.58%", icon: ShieldCheck },
            { id: "gate", label: "GATE CSE 2027", count: "9 Subj", icon: GraduationCap },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as typeof activeTab);
                  setPipelineStage(null);
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition ${
                  active
                    ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? "text-white" : "text-slate-400"}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${active ? "bg-white/20 text-white" : "bg-slate-800 text-slate-300"}`}>
                  {item.count}
                </span>
              </button>
            );
          })}

          <div className="pt-3 pb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Ph.D. Outreach
          </div>
          {[
            { id: "directory", label: "All Profiles", count: vault.professors.length + (vault.partTimeProfessors?.length ?? 0), icon: Award },
            { id: "institutes", label: "Institutes", count: vault.institutes.length, icon: Building2 },
            { id: "professors", label: "Full-Time Ph.D.", count: vault.professors.length, icon: Users },
            { id: "part_time", label: "Part-Time Ph.D.", count: vault.partTimeProfessors?.length ?? 0, icon: Briefcase },
            { id: "foreign", label: "Foreign Outreach", count: vault.foreignOutreach?.length ?? 0, icon: Layers },
            { id: "admissions", label: "Applications", count: formalPortalEntries.length, icon: FileText },
            { id: "mailed", label: "Mailed Companies", count: mailedEntries.length, icon: Mail },
            { id: "lors", label: "LORs & Docs", count: 2, icon: FileText },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as typeof activeTab);
                  setPipelineStage(null);
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition ${
                  active
                    ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? "text-white" : "text-slate-400"}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}

          <div className="pt-4 pb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Shortcuts
          </div>
          <button
            onClick={() => {
              setActiveTab("institutes");
              if (vault.institutes[0]) startEditing(vault.institutes[0]);
            }}
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-slate-300 hover:bg-slate-800/80 hover:text-white transition"
          >
            <Plus className="h-4 w-4 shrink-0 text-slate-400" />
            <span>Update Institute</span>
          </button>
          <button
            onClick={() => window.print()}
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-slate-300 hover:bg-slate-800/80 hover:text-white transition"
          >
            <Printer className="h-4 w-4 shrink-0 text-slate-400" />
            <span>Print / PDF</span>
          </button>
          <button
            onClick={handleExportJson}
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-slate-300 hover:bg-slate-800/80 hover:text-white transition"
          >
            <Download className="h-4 w-4 shrink-0 text-slate-400" />
            <span>Backup Data</span>
          </button>
        </nav>

        <div className="border-t border-slate-800 p-3 flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-600/20 text-orange-400 text-xs font-bold">
            NK
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{vault.candidate.name}</div>
            <div className="text-[10px] text-slate-400 truncate">M.Tech CSE Research</div>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 lg:h-screen lg:overflow-y-auto px-4 py-5 sm:px-6 lg:px-8 print:overflow-visible print:h-auto">
        <div className="mx-auto max-w-7xl space-y-5">
          {/* Header matching reference */}
          <header
            className={`flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b pb-4 ${
              dark ? "border-slate-800" : "border-slate-200"
            }`}
          >
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                {activeTab === "highlights"
                  ? "Ph.D. Applications & Outreach"
                  : activeTab === "calendar"
                    ? "M.Tech & Academic Calendar (2027)"
                    : activeTab === "career"
                      ? "Career Plan & Part-Time Ph.D. Matrix"
                  : activeTab === "ugc_net"
                    ? "UGC-NET & JRF Tracker"
                    : activeTab === "gate"
                      ? "GATE CSE 2027 — 2-Month Plan"
                      : activeTab === "directory"
                        ? "All Professor Profiles"
                        : activeTab === "institutes"
                          ? "30 Institutes (NIRF Ranked)"
                          : activeTab === "professors"
                            ? "Full-Time Ph.D. Outreach"
                            : activeTab === "part_time"
                              ? "Part-Time Ph.D. Outreach"
                              : activeTab === "foreign"
                                ? "Foreign Outreach & IST Times"
                                : activeTab === "admissions"
                                  ? "Formal Applications"
                                  : activeTab === "mailed"
                                    ? "Mailed Companies & Fellowships"
                                    : "Letters of Recommendation"}
              </h1>
              <p className={`text-xs mt-1 truncate ${dark ? "text-slate-400" : "text-slate-600"}`}>
                {vault.candidate.name} &nbsp;|&nbsp; {vault.candidate.profile}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${
                  dark
                    ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Last Updated: {formatLastUpdated(vault.lastSynced)}
              </span>

              <button
                onClick={toggleTheme}
                title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                  dark
                    ? "border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200"
                    : "border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
                }`}
              >
                {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              </button>

              <button
                onClick={handleCopyAllForAi}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition ${
                  copiedAll
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                    : dark
                      ? "border-orange-500/40 bg-orange-500/15 hover:bg-orange-500/25 text-orange-300"
                      : "border-orange-300 bg-orange-50 hover:bg-orange-100 text-orange-700"
                }`}
              >
                {copiedAll ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedAll ? "Copied!" : "Copy All for AI"}
              </button>

              <button
                onClick={() => window.print()}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition ${
                  dark
                    ? "border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200"
                    : "border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
                }`}
              >
                <Printer className="h-3.5 w-3.5" />
                Print / PDF
              </button>

              <button
                onClick={handleExportJson}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition ${
                  dark
                    ? "border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200"
                    : "border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
                }`}
              >
                <Download className="h-3.5 w-3.5" />
                Backup
              </button>

              <button
                onClick={handleLock}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition ${
                  dark
                    ? "bg-red-500/15 border-red-500/30 text-red-300 hover:bg-red-500/25"
                    : "bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
                }`}
              >
                <LogOut className="h-3.5 w-3.5" />
                Lock
              </button>
            </div>
          </header>

          {/* Mobile Page Navigation (since sidebar is desktop-only) */}
          <nav className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1 print:hidden">
            {[
              { id: "highlights", label: `Dashboard (${visibleActiveLeads.length})` },
              { id: "calendar", label: "M.Tech Calendar" },
              { id: "career", label: "Career & PT" },
              { id: "ugc_net", label: "UGC-NET" },
              { id: "gate", label: "GATE 2027" },
              { id: "directory", label: `All Profiles (${vault.professors.length + (vault.partTimeProfessors?.length ?? 0)})` },
              { id: "institutes", label: `Institutes (${vault.institutes.length})` },
              { id: "professors", label: `Full-Time (${vault.professors.length})` },
              { id: "part_time", label: `Part-Time (${vault.partTimeProfessors?.length ?? 0})` },
              { id: "foreign", label: `Foreign (${vault.foreignOutreach?.length ?? 0})` },
              { id: "admissions", label: `Applications (${formalPortalEntries.length})` },
              { id: "mailed", label: `Mailed (${mailedEntries.length})` },
              { id: "lors", label: "LORs (2)" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as typeof activeTab);
                  setPipelineStage(null);
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  activeTab === tab.id
                    ? dark
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-900 text-white"
                    : dark
                      ? "bg-zinc-900 text-zinc-300 border border-zinc-800"
                      : "bg-white text-slate-700 border border-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Upcoming Schedule Strip (Dashboard Only) */}
          {activeTab === "highlights" && (
            <section
              className={`rounded-xl border p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between ${
                dark
                  ? "border-orange-500/25 bg-gradient-to-r from-orange-950/30 via-slate-900/60 to-emerald-950/25"
                  : "border-orange-200/80 bg-gradient-to-r from-orange-50/80 via-white to-emerald-50/70 shadow-xs"
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  Upcoming January 2027 Highlights
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                  <span><strong>Jan 6 (9 AM):</strong> IIT KGP <em>TribeEyeAI</em></span>
                  <span><strong>Jan 7 (11 AM):</strong> IIT Roorkee — Dr. Jagnyashini (<a href="https://meet.google.com/fwd-ftwv-ypg" target="_blank" rel="noreferrer" className="underline text-emerald-600 dark:text-emerald-400">Meet</a>)</span>
                  <span><strong>Jan 9 (10 AM):</strong> TiHAN IIT Hyderabad</span>
                  <span><strong>Jan 31:</strong> SMU Ph.D. &amp; Google Pre-Doc</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  onClick={() => setActiveTab("calendar")}
                  className="bg-orange-600 hover:bg-orange-500 text-white text-xs h-8"
                >
                  <Calendar className="h-3.5 w-3.5 mr-1.5" />
                  M.Tech Calendar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setActiveTab("career")}
                  className="text-xs h-8"
                >
                  Career &amp; PT Matrix
                </Button>
              </div>
            </section>
          )}

          {/* 4 KPI Summary Cards (Dashboard Page Only) */}
          {activeTab === "highlights" && stats && (
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div
                className={`rounded-xl border p-4 flex items-center gap-3 ${
                  dark
                    ? "border-emerald-500/20 bg-emerald-950/25"
                    : "border-emerald-200/80 bg-emerald-50/70 shadow-xs"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <div className={`text-[11px] font-medium ${dark ? "text-zinc-400" : "text-slate-600"}`}>
                    Active &amp; Warm Leads
                  </div>
                  <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    {stats.activeWarm}
                  </div>
                </div>
              </div>

              <div
                className={`rounded-xl border p-4 flex items-center gap-3 ${
                  dark
                    ? "border-sky-500/20 bg-sky-950/25"
                    : "border-sky-200/80 bg-sky-50/70 shadow-xs"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <div className={`text-[11px] font-medium ${dark ? "text-zinc-400" : "text-slate-600"}`}>
                    Institutes Contacted
                  </div>
                  <div className="text-2xl font-bold">
                    {stats.contactedInst}{" "}
                    <span className={`text-sm font-normal ${dark ? "text-zinc-500" : "text-slate-400"}`}>
                      / {stats.totalInst}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`rounded-xl border p-4 flex items-center gap-3 ${
                  dark
                    ? "border-indigo-500/20 bg-indigo-950/25"
                    : "border-indigo-200/80 bg-indigo-50/70 shadow-xs"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <div className={`text-[11px] font-medium ${dark ? "text-zinc-400" : "text-slate-600"}`}>
                    Full-Time Ph.D. (India)
                  </div>
                  <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                    {stats.replies}{" "}
                    <span className={`text-sm font-normal ${dark ? "text-zinc-500" : "text-slate-400"}`}>
                      / {stats.totalProfs} replied
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`rounded-xl border p-4 flex items-center gap-3 ${
                  dark
                    ? "border-violet-500/20 bg-violet-950/25"
                    : "border-violet-200/80 bg-violet-50/70 shadow-xs"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-400">
                  <Briefcase className="h-5 w-5" />
                </div>
                <div>
                  <div className={`text-[11px] font-medium ${dark ? "text-zinc-400" : "text-slate-600"}`}>
                    Part-Time Ph.D. (India)
                  </div>
                  <div className="text-2xl font-bold text-violet-600 dark:text-violet-400">
                    {stats.ptReplies}{" "}
                    <span className={`text-sm font-normal ${dark ? "text-zinc-500" : "text-slate-400"}`}>
                      / {stats.totalPartTime} ({stats.ptDelivered} delivered)
                    </span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Application Pipeline (Dashboard Page Only) */}
          {activeTab === "highlights" && (
          <section
            className={`rounded-xl border p-4 print:hidden ${
              dark ? "border-zinc-800 bg-zinc-900/60" : "border-slate-200 bg-white shadow-xs"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-emerald-500" />
                <span className="text-xs font-semibold">Application Pipeline</span>
                <span className={`text-[11px] ${dark ? "text-zinc-400" : "text-slate-500"}`}>
                  (Workflow Stages — click a stage to filter)
                </span>
              </div>
              {pipelineStage !== null && (
                <button
                  onClick={() => setPipelineStage(null)}
                  className="text-[11px] font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  Clear stage filter
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {PIPELINE_STAGES.map((st, idx) => {
                const isSelected = pipelineStage === st.id;
                const count = pipelineCounts[idx] ?? 0;
                return (
                  <button
                    key={st.id}
                    onClick={() => {
                      setActiveTab("highlights");
                      setPipelineStage(isSelected ? null : st.id);
                    }}
                    className={`rounded-lg border px-3 py-2 text-left transition ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                        : dark
                          ? "border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700"
                          : "border-slate-200 bg-slate-50/80 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <div className="text-[11px] font-medium truncate">{st.label}</div>
                    <div className={`text-xs font-bold mt-0.5 ${isSelected ? "text-white" : "text-emerald-600 dark:text-emerald-400"}`}>
                      ({count})
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
          )}

          {/* Clean Page Title & Search Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
            <div className="flex items-center gap-3">
              {activeTab !== "highlights" && (
                <button
                  onClick={() => {
                    setActiveTab("highlights");
                    setPipelineStage(null);
                  }}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    dark
                      ? "border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  ← Dashboard
                </button>
              )}
              <h2 className="text-base sm:text-lg font-semibold tracking-tight">
                {activeTab === "highlights" && `Active Leads (${visibleActiveLeads.length})`}
                {activeTab === "directory" && `All Professor Profiles (${vault.professors.length + (vault.partTimeProfessors?.length ?? 0)})`}
                {activeTab === "institutes" && `30 Institutes — NIRF Ranked (${vault.institutes.length})`}
                {activeTab === "professors" && `Full-Time Ph.D. Outreach (${vault.professors.length})`}
                {activeTab === "part_time" && `Part-Time Ph.D. Outreach (${vault.partTimeProfessors?.length ?? 0})`}
                {activeTab === "foreign" && `Foreign Outreach & IST Connect Windows (${vault.foreignOutreach?.length ?? 0})`}
                {activeTab === "admissions" && `Formal Applications (${formalPortalEntries.length})`}
                {activeTab === "mailed" && `Mailed Companies & Fellowships (${mailedEntries.length})`}
                {activeTab === "lors" && "Letters of Recommendation & Docs (2)"}
              </h2>
            </div>

            {activeTab !== "admissions" && activeTab !== "mailed" && activeTab !== "lors" && activeTab !== "gate" && activeTab !== "ugc_net" && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search institute, professor, note..."
                    className="w-64 pl-8 h-8 text-xs bg-card"
                  />
                </div>

                {activeTab === "institutes" && (
                  <select
                    value={instFilter}
                    onChange={(e) =>
                      setInstFilter(e.target.value as typeof instFilter)
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs ${
                      dark
                        ? "border-zinc-800 bg-zinc-900 text-zinc-200"
                        : "border-slate-300 bg-white text-slate-700"
                    }`}
                  >
                    <option value="all">All (30)</option>
                    <option value="full_time">Full-Time</option>
                    <option value="part_time">Part-Time</option>
                    <option value="contacted">Contacted</option>
                    <option value="not_contacted">Not Contacted</option>
                  </select>
                )}

                {activeTab === "professors" && (
                  <select
                    value={profFilter}
                    onChange={(e) =>
                      setProfFilter(e.target.value as typeof profFilter)
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs ${
                      dark
                        ? "border-zinc-800 bg-zinc-900 text-zinc-200"
                        : "border-slate-300 bg-white text-slate-700"
                    }`}
                  >
                    <option value="all">All ({vault.professors.length})</option>
                    <option value="replied">Replied</option>
                    <option value="awaiting">Waiting Reply</option>
                  </select>
                )}

                {activeTab === "part_time" && (
                  <select
                    value={ptFilter}
                    onChange={(e) =>
                      setPtFilter(e.target.value as typeof ptFilter)
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs ${
                      dark
                        ? "border-zinc-800 bg-zinc-900 text-zinc-200"
                        : "border-slate-300 bg-white text-slate-700"
                    }`}
                  >
                    <option value="all">
                      All ({vault.partTimeProfessors?.length ?? 0})
                    </option>
                    <option value="replied">Replied</option>
                    <option value="awaiting">Waiting Reply</option>
                    <option value="bounced">Bounced</option>
                  </select>
                )}
              </div>
            )}
          </div>

          {/* TAB 1: Active Leads + Right Insights Rail (2-Column Dashboard) */}
          {activeTab === "highlights" && (
            <div className="grid gap-6 xl:grid-cols-[1fr_320px] items-start">
            <div className="grid gap-4 md:grid-cols-1">
              {visibleActiveLeads.map((lead) => {
                const stage = getInstituteStage(lead);
                const prob = getSelectionProbability(lead, vault);
                const isExpanded = expandedLeadRank === lead.rank;
                const matchingProfs = vault.professors
                  .filter((p) => p.nirfRank === lead.rank && p.replied)
                  .slice(0, 3);

                return (
                  <div
                    key={lead.rank}
                    className={`rounded-xl border p-4 sm:p-5 space-y-4 transition-all ${getCardAccentBorder(
                      lead.priority,
                      stage
                    )} ${
                      dark
                        ? "border-zinc-800 bg-zinc-900/70"
                        : "border-slate-200 bg-white shadow-xs"
                    }`}
                  >
                    {/* Card Header */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setExpandedLeadRank(isExpanded ? null : lead.rank)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setExpandedLeadRank(isExpanded ? null : lead.rank);
                        }
                      }}
                      className="flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${
                            dark
                              ? "border-zinc-700 bg-zinc-800 text-orange-400"
                              : "border-orange-200 bg-orange-50 text-orange-700"
                          }`}
                        >
                          {lead.shortName.slice(0, 5)}
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-sm sm:text-base font-bold leading-snug truncate">
                            {lead.institute}
                          </h2>
                          <div
                            className={`text-xs mt-0.5 ${
                              dark ? "text-zinc-400" : "text-slate-500"
                            }`}
                          >
                            NIRF #{lead.rank} • Score: {lead.score.toFixed(2)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getBadgeClass(
                            lead.priority,
                            dark
                          )}`}
                        >
                          {lead.status}
                        </span>
                        <span className="p-1 rounded-md text-muted-foreground hover:bg-muted">
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </span>
                      </div>
                    </div>

                    {isExpanded && (
                      <>

                    {/* Contacts & Next Step */}
                    <div className="grid gap-2 sm:grid-cols-2 text-xs">
                      <div className={dark ? "text-zinc-300" : "text-slate-700"}>
                        <span className="font-semibold">Contacts: </span>
                        {lead.faculty}
                      </div>
                      <div className={dark ? "text-zinc-300" : "text-slate-700"}>
                        <span className="font-semibold">Next Step: </span>
                        {lead.nextFollowUp || "TBD"}
                      </div>
                    </div>

                    {/* Realistic Selection Probability */}
                    <div
                      className={`rounded-lg border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] ${
                        dark
                          ? "border-zinc-800 bg-zinc-950/40"
                          : "border-slate-200/80 bg-slate-50/50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">Est. Selection Chance:</span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-bold ${
                            prob.tier === "High"
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : prob.tier === "Moderate"
                                ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                                : "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                          }`}
                        >
                          ~{prob.percent}% ({prob.tier})
                        </span>
                      </div>
                      <span className={`text-[10px] ${dark ? "text-zinc-400" : "text-slate-500"}`}>
                        {prob.reasons.slice(0, 2).join(" • ")}
                      </span>
                    </div>

                    {/* Mini 6-Stage Pipeline Stepper */}
                    <div className="pt-1">
                      <div className="grid grid-cols-6 gap-1 items-center">
                        {PIPELINE_STAGES.map((st) => {
                          const completed = st.id < stage;
                          const current = st.id === stage;
                          return (
                            <div key={st.id} className="flex flex-col items-center text-center">
                              <div
                                className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                                  completed
                                    ? "bg-emerald-500 border-emerald-500 text-white"
                                    : current
                                      ? "bg-emerald-600 border-emerald-600 text-white ring-2 ring-emerald-500/30"
                                      : dark
                                        ? "border-zinc-700 bg-zinc-800 text-zinc-500"
                                        : "border-slate-300 bg-white text-slate-400"
                                }`}
                              >
                                {completed ? "✓" : current ? "●" : ""}
                              </div>
                              <span
                                className={`mt-1 text-[9px] leading-tight line-clamp-2 ${
                                  current
                                    ? "font-bold text-emerald-600 dark:text-emerald-400"
                                    : dark
                                      ? "text-zinc-500"
                                      : "text-slate-500"
                                }`}
                              >
                                {st.short}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Activity Timeline (Latest First) */}
                    <div
                      className={`rounded-lg border p-3 space-y-2.5 ${
                        dark
                          ? "border-zinc-800 bg-zinc-950/60"
                          : "border-slate-200/80 bg-slate-50/70"
                      }`}
                    >
                      <div className={`text-[11px] font-semibold ${dark ? "text-zinc-300" : "text-slate-700"}`}>
                        Activity Timeline (Latest First)
                      </div>
                      {matchingProfs.length > 0 ? (
                        <div className="space-y-2">
                          {matchingProfs.map((prof) => (
                            <button
                              key={prof.id}
                              type="button"
                              onClick={() => {
                                setSelectedProf({ prof, track: "Full-Time Ph.D." });
                              }}
                              className={`w-full text-left text-xs border-b last:border-b-0 pb-2 last:pb-0 rounded transition hover:opacity-90 ${
                                dark ? "border-zinc-800" : "border-slate-200/70"
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1">
                                <span className="font-semibold inline-flex items-center gap-1.5 text-sky-600 dark:text-sky-400 hover:underline">
                                  <Mail className="h-3 w-3 text-sky-500" />
                                  {prof.professor}
                                </span>
                                <span className={`text-[10px] ${dark ? "text-zinc-400" : "text-slate-500"}`}>
                                  {prof.dateSent} • {prof.status}
                                </span>
                              </div>
                              <p className={`mt-1 text-[11px] leading-relaxed ${dark ? "text-zinc-300" : "text-slate-600"}`}>
                                {prof.summary}
                              </p>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className={`text-xs leading-relaxed ${dark ? "text-zinc-300" : "text-slate-600"}`}>
                          {lead.response}
                        </p>
                      )}
                    </div>

                    {/* Card Footer */}
                    <div
                      className={`flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-[11px] ${
                        dark ? "border-zinc-800 text-zinc-400" : "border-slate-100 text-slate-500"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Last Update: {lead.dateContacted || "—"}
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                          <Clock className="h-3 w-3" />
                          Next: {lead.nextFollowUp || "TBD"}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setActiveTab("institutes");
                          startEditing(lead);
                        }}
                        className={`inline-flex items-center gap-1 font-medium hover:underline ${
                          dark ? "text-zinc-300" : "text-slate-700"
                        }`}
                      >
                        <Edit3 className="h-3 w-3" /> Update
                      </button>
                    </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
            {stats && (
              <DashboardInsights
                stats={stats}
                pipelineCounts={pipelineCounts}
                pipelineLabels={PIPELINE_STAGES.map((s) => s.label)}
              />
            )}
            </div>
          )}

          {/* TAB 1B: Unified Professor Directory */}
          {activeTab === "directory" && (
            <DirectoryTab
              vault={vault}
              search={search}
              dark={dark}
              onSelectProf={(prof, track) => {
                setSelectedProf({ prof, track });
              }}
            />
          )}

        {/* TAB 2: 30 Institutes (NIRF Sorted) */}
        {activeTab === "institutes" && (
          <div
            className={`overflow-x-auto rounded-xl border ${
              dark
                ? "border-zinc-800 bg-zinc-900/40"
                : "border-slate-200 bg-white shadow-xs"
            }`}
          >
            <table className="w-full text-left text-xs">
              <thead
                className={`border-b ${
                  dark
                    ? "border-zinc-800 bg-zinc-900 text-zinc-400"
                    : "border-slate-200 bg-slate-50 text-slate-600"
                }`}
              >
                <tr>
                  <th className="px-4 py-3 font-medium">NIRF</th>
                  <th className="px-4 py-3 font-medium">Institute</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Latest Update</th>
                  <th className="px-4 py-3 font-medium">Next Step</th>
                  <th className="px-4 py-3 font-medium print:hidden">Edit</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y ${
                  dark ? "divide-zinc-800/70" : "divide-slate-100"
                }`}
              >
                {filteredInstitutes.map((inst) => {
                  const isEditing = editingRank === inst.rank && editDraft;
                  return (
                    <tr
                      key={inst.rank}
                      className={`align-top ${
                        dark ? "hover:bg-zinc-900/60" : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="px-4 py-3 font-mono font-semibold">
                        #{inst.rank}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{inst.institute}</span>
                          {(() => {
                            const badge = getModeBadge(getInstituteMode(inst), dark);
                            return badge ? (
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${badge.cls}`}
                              >
                                {badge.label}
                              </span>
                            ) : null;
                          })()}
                        </div>
                        <div
                          className={`text-[11px] ${
                            dark ? "text-zinc-500" : "text-slate-500"
                          }`}
                        >
                          {inst.city} • Score {inst.score.toFixed(2)}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <div className="space-y-1.5">
                            <input
                              value={editDraft.status}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  status: e.target.value,
                                })
                              }
                              className={`w-36 rounded border px-2 py-1 text-xs ${
                                dark
                                  ? "border-zinc-700 bg-zinc-950"
                                  : "border-slate-300 bg-white"
                              }`}
                            />
                            <select
                              value={editDraft.priority}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  priority: e.target
                                    .value as InstituteEntry["priority"],
                                })
                              }
                              className={`w-36 rounded border px-2 py-1 text-xs ${
                                dark
                                  ? "border-zinc-700 bg-zinc-950"
                                  : "border-slate-300 bg-white"
                              }`}
                            >
                              <option value="active">Active</option>
                              <option value="warm">Warm</option>
                              <option value="contacted">Contacted</option>
                              <option value="pending">Not Contacted</option>
                            </select>
                          </div>
                        ) : (
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getBadgeClass(
                              inst.priority,
                              dark
                            )}`}
                          >
                            {inst.status}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 max-w-sm">
                        {isEditing ? (
                          <textarea
                            rows={2}
                            value={editDraft.response}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                response: e.target.value,
                              })
                            }
                            className={`w-full rounded border px-2 py-1 text-xs ${
                              dark
                                ? "border-zinc-700 bg-zinc-950"
                                : "border-slate-300 bg-white"
                            }`}
                          />
                        ) : (
                          <span
                            className={
                              dark ? "text-zinc-300" : "text-slate-700"
                            }
                          >
                            {inst.response || "—"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <input
                            value={editDraft.nextFollowUp}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                nextFollowUp: e.target.value,
                              })
                            }
                            className={`w-32 rounded border px-2 py-1 text-xs ${
                              dark
                                ? "border-zinc-700 bg-zinc-950"
                                : "border-slate-300 bg-white"
                            }`}
                          />
                        ) : (
                          inst.nextFollowUp || "—"
                        )}
                      </td>
                      <td className="px-4 py-3 print:hidden">
                        {isEditing ? (
                          <div className="flex gap-1">
                            <button
                              onClick={saveEdit}
                              className="rounded bg-emerald-600 p-1.5 text-white hover:bg-emerald-500"
                              title="Save"
                            >
                              <Save className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingRank(null);
                                setEditDraft(null);
                              }}
                              className={`rounded p-1.5 ${
                                dark
                                  ? "bg-zinc-800 text-zinc-300"
                                  : "bg-slate-200 text-slate-700"
                              }`}
                              title="Cancel"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => startEditing(inst)}
                            className={`rounded border p-1.5 ${
                              dark
                                ? "border-zinc-700 text-zinc-400 hover:text-zinc-100"
                                : "border-slate-300 text-slate-500 hover:text-slate-900"
                            }`}
                            title="Edit"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 3: 44 Professors (NIRF Sorted) */}
        {activeTab === "professors" && (
          <div
            className={`overflow-x-auto rounded-xl border ${
              dark
                ? "border-zinc-800 bg-zinc-900/40"
                : "border-slate-200 bg-white shadow-xs"
            }`}
          >
            <table className="w-full text-left text-xs">
              <thead
                className={`border-b ${
                  dark
                    ? "border-zinc-800 bg-zinc-900 text-zinc-400"
                    : "border-slate-200 bg-slate-50 text-slate-600"
                }`}
              >
                <tr>
                  <th className="px-4 py-3 font-medium">NIRF</th>
                  <th className="px-4 py-3 font-medium">Institute</th>
                  <th className="px-4 py-3 font-medium">Professor</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Summary</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y ${
                  dark ? "divide-zinc-800/70" : "divide-slate-100"
                }`}
              >
                {filteredProfessors.map((prof) => (
                  <tr
                    key={prof.id}
                    onClick={() => {
                      setSelectedProf({ prof, track: "Full-Time Ph.D." });
                    }}
                    className={`align-top cursor-pointer transition ${
                      dark ? "hover:bg-zinc-900/60" : "hover:bg-slate-50"
                    }`}
                  >
                    <td className="px-4 py-3 font-mono">#{prof.nirfRank}</td>
                    <td className="px-4 py-3 font-medium">{prof.institute}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-sky-600 dark:text-sky-400 hover:underline">
                        {prof.professor}
                      </div>
                      <div
                        className={`text-[11px] ${
                          dark ? "text-zinc-500" : "text-slate-500"
                        }`}
                      >
                        {prof.dept}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={`mailto:${prof.email}`}
                        className="inline-flex items-center gap-1 text-sky-500 hover:underline font-mono text-[11px]"
                      >
                        <Mail className="h-3 w-3" />
                        {prof.email}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      {prof.replied ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                            dark
                              ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {prof.status}
                        </span>
                      ) : (
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] ${
                            dark
                              ? "border-zinc-700 bg-zinc-800 text-zinc-400"
                              : "border-slate-200 bg-slate-100 text-slate-600"
                          }`}
                        >
                          {prof.status}
                        </span>
                      )}
                    </td>
                    <td
                      className={`px-4 py-3 max-w-sm ${
                        dark ? "text-zinc-300" : "text-slate-700"
                      }`}
                    >
                      {prof.summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: Part-Time Ph.D. Outreach (India) */}
        {activeTab === "part_time" && (
          <div className="space-y-3">
            <div
              className={`rounded-xl border px-4 py-3 text-xs ${
                dark
                  ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-200"
                  : "border-indigo-200 bg-indigo-50 text-indigo-800"
              }`}
            >
              Framed under <strong>NITRA Technical Campus, Ghaziabad</strong> + formal NOC (Dec 8 & Dec 10 batches — zero overlap with Full-Time outreach).
            </div>
            <div
              className={`overflow-x-auto rounded-xl border ${
                dark
                  ? "border-zinc-800 bg-zinc-900/40"
                  : "border-slate-200 bg-white shadow-xs"
              }`}
            >
              <table className="w-full text-left text-xs">
                <thead
                  className={`border-b ${
                    dark
                      ? "border-zinc-800 bg-zinc-900 text-zinc-400"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  <tr>
                    <th className="px-4 py-3 font-medium">Track</th>
                    <th className="px-4 py-3 font-medium">Institute</th>
                    <th className="px-4 py-3 font-medium">Professor</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Summary</th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y ${
                    dark ? "divide-zinc-800/70" : "divide-slate-100"
                  }`}
                >
                  {filteredPartTime.map((prof) => (
                    <tr
                      key={prof.id}
                      onClick={() => {
                        setSelectedProf({ prof, track: "Part-Time Ph.D." });
                      }}
                      className={`align-top cursor-pointer transition ${
                        dark ? "hover:bg-zinc-900/60" : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="px-4 py-3 font-mono">
                        <span
                          className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                            dark
                              ? "border-indigo-500/30 bg-indigo-500/15 text-indigo-300"
                              : "border-indigo-200 bg-indigo-50 text-indigo-700"
                          }`}
                        >
                          {prof.priorityTag || "PT"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{prof.institute}</div>
                        {prof.nirfRank > 0 ? (
                          <div
                            className={`text-[11px] ${
                              dark ? "text-zinc-500" : "text-slate-500"
                            }`}
                          >
                            NIRF Research #{prof.nirfRank}
                          </div>
                        ) : (
                          <div
                            className={`text-[11px] ${
                              dark ? "text-zinc-600" : "text-slate-400"
                            }`}
                          >
                            NIRF Research: Outside Top 50
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{prof.professor}</div>
                        <div
                          className={`text-[11px] ${
                            dark ? "text-zinc-500" : "text-slate-500"
                          }`}
                        >
                          {prof.dept}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <a
                          href={`mailto:${prof.email}`}
                          className="inline-flex items-center gap-1 text-sky-500 hover:underline font-mono text-[11px]"
                        >
                          <Mail className="h-3 w-3" />
                          {prof.email}
                        </a>
                      </td>
                      <td className="px-4 py-3">
                        {prof.replied ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                              dark
                                ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {prof.status}
                          </span>
                        ) : prof.bounced ? (
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                              dark
                                ? "border-red-500/30 bg-red-500/15 text-red-300"
                                : "border-red-200 bg-red-50 text-red-700"
                            }`}
                          >
                            {prof.status}
                          </span>
                        ) : (
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] ${
                              dark
                                ? "border-zinc-700 bg-zinc-800 text-zinc-400"
                                : "border-slate-200 bg-slate-100 text-slate-600"
                            }`}
                          >
                            {prof.status}
                          </span>
                        )}
                      </td>
                      <td
                        className={`px-4 py-3 max-w-sm ${
                          dark ? "text-zinc-300" : "text-slate-700"
                        }`}
                      >
                        {prof.summary}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {partVault && <PartTimeVaultSection partVault={partVault} dark={dark} />}
          </div>
        )}

        {/* TAB 5: Foreign Outreach (41) */}
        {activeTab === "foreign" && (
          <ForeignTab entries={vault.foreignOutreach ?? []} search={search} />
        )}

        {/* TAB 5: Formal Portal Applications */}
        {activeTab === "admissions" && (
          <ApplicationsTab entries={formalPortalEntries} dark={dark} />
        )}

        {/* TAB 5B: Mailed Companies & Fellowships */}
        {activeTab === "mailed" && (
          <div className="grid gap-4 md:grid-cols-2">
            {mailedEntries.map((item) => (
              <Card key={`${item.institute}-${item.reference}`} className="border-border bg-card shadow-xs">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-sm font-semibold">{item.institute}</CardTitle>
                    <Badge
                      variant="secondary"
                      className={`text-[11px] shrink-0 ${
                        item.status.toLowerCase().includes("bounced")
                          ? "bg-rose-500/15 text-rose-500"
                          : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {item.status}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">
                    {item.date} • To: <code className="font-mono">{item.reference}</code>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs leading-relaxed text-card-foreground/90">
                    {item.details}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* TAB 6: LORs & Docs */}
        {activeTab === "lors" && <LorsTab />}

        {/* TAB 7: GATE CSE 2027 */}
        {activeTab === "gate" && <GateSection />}

        {/* TAB 8: UGC-NET */}
        {activeTab === "ugc_net" && <UgcNetSection />}

        {/* TAB 9: M.Tech & Academic Calendar */}
        {activeTab === "calendar" && <MtechCalendarSection dark={dark} />}

        {/* TAB 10: Career Plan & Part-Time Ph.D. Matrix */}
        {activeTab === "career" && <CareerPlanSection />}
        </div>
      </main>

      {/* Professor Profile & Email Thread Modal */}
      {selectedProf && (
        <ProfessorModal
          prof={selectedProf.prof}
          track={selectedProf.track}
          dark={dark}
          onClose={() => setSelectedProf(null)}
          onSaveNote={(updatedSummary) => {
            if (!vault) return;
            const key =
              selectedProf.track === "Full-Time Ph.D."
                ? "professors"
                : "partTimeProfessors";
            const list = (vault[key] ?? []).map((item) =>
              item.id === selectedProf.prof.id
                ? { ...item, summary: updatedSummary }
                : item
            );
            persistVault({
              ...vault,
              lastSynced: new Date().toISOString(),
              [key]: list,
            });
            setSelectedProf({
              prof: { ...selectedProf.prof, summary: updatedSummary },
              track: selectedProf.track,
            });
          }}
        />
      )}
    </div>
  );
}
