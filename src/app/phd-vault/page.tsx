"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Award,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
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
import {
  decryptVault,
  type InstituteEntry,
  type PhdVaultData,
  type ProfessorEntry,
} from "@/lib/phd-vault-crypto";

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
  const [activeTab, setActiveTab] = useState<
    "highlights" | "institutes" | "professors" | "part_time" | "foreign" | "admissions"
  >("highlights");
  const [search, setSearch] = useState("");
  const [instFilter, setInstFilter] = useState<
    "all" | "full_time" | "part_time" | "contacted" | "not_contacted"
  >("all");
  const [profFilter, setProfFilter] = useState<"all" | "replied" | "awaiting">(
    "all"
  );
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
  const [profNoteDraft, setProfNoteDraft] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(STORAGE_THEME_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
      } else if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        setTheme("dark");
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
    return [...vault.partTimeProfessors].filter((prof) => {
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
          dark ? "bg-zinc-950 text-zinc-100" : "bg-slate-50 text-slate-900"
        }`}
      >
        <div
          className={`w-full max-w-md rounded-2xl border p-7 shadow-xl ${
            dark
              ? "border-zinc-800 bg-zinc-900"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                  dark
                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                    : "bg-emerald-50 border-emerald-200 text-emerald-600"
                }`}
              >
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">Ph.D. Tracker</h1>
                <p
                  className={`text-xs ${
                    dark ? "text-zinc-400" : "text-slate-500"
                  }`}
                >
                  Private • Encrypted
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className={`rounded-lg border p-2 transition ${
                dark
                  ? "border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
                  : "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
              title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {dark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>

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

            <div>
              <label
                htmlFor="vault-password"
                className={`block text-sm font-medium mb-1.5 ${
                  dark ? "text-zinc-300" : "text-slate-700"
                }`}
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="vault-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password..."
                  disabled={unlocking || lockSecondsLeft > 0}
                  className={`w-full rounded-xl border px-4 py-2.5 pr-11 text-sm focus:border-emerald-500 focus:outline-none ${
                    dark
                      ? "border-zinc-700 bg-zinc-950 text-zinc-100 placeholder-zinc-500"
                      : "border-slate-300 bg-white text-slate-900 placeholder-slate-400"
                  }`}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 ${
                    dark
                      ? "text-zinc-400 hover:text-zinc-200"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
                  dark
                    ? "border-red-500/30 bg-red-500/10 text-red-300"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={unlocking || lockSecondsLeft > 0}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-2.5 text-sm font-medium text-white transition"
            >
              <Lock className="h-4 w-4" />
              {unlocking
                ? "Unlocking..."
                : lockSecondsLeft > 0
                  ? `Locked (${lockSecondsLeft}s)`
                  : "Open Tracker"}
            </button>
          </form>
        </div>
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

  return (
    <div
      className={`min-h-screen flex transition-colors print:block print:bg-white print:text-black ${
        dark ? "bg-zinc-950 text-zinc-100" : "bg-slate-100/70 text-slate-900"
      }`}
    >
      {/* Left CRM Sidebar */}
      <aside
        className={`hidden lg:flex lg:w-56 lg:shrink-0 lg:flex-col border-r print:hidden ${
          dark ? "border-zinc-800 bg-zinc-900/80" : "border-slate-200 bg-white"
        }`}
      >
        <div
          className={`flex items-center gap-2.5 px-4 py-4 border-b ${
            dark ? "border-zinc-800" : "border-slate-200"
          }`}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-emerald-600">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold leading-tight">Ph.D. Outreach</div>
            <div className={`text-[11px] ${dark ? "text-zinc-400" : "text-slate-500"}`}>
              Research Applications
            </div>
          </div>
        </div>

        <nav className="flex-1 px-2.5 py-3 space-y-1 text-xs font-medium">
          {[
            { id: "highlights", label: "Dashboard", icon: LayoutDashboard },
            { id: "institutes", label: "Institutes (30)", icon: Building2 },
            { id: "professors", label: "Full-Time Ph.D.", icon: Users },
            { id: "part_time", label: "Part-Time Ph.D.", icon: Briefcase },
            { id: "foreign", label: "Foreign Outreach", icon: Layers },
            { id: "admissions", label: "Applications", icon: FileText },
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
                className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left transition ${
                  active
                    ? dark
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-900 text-white"
                    : dark
                      ? "text-zinc-300 hover:bg-zinc-800"
                      : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className={`pt-4 pb-1 px-3 text-[10px] font-semibold uppercase tracking-wider ${dark ? "text-zinc-500" : "text-slate-400"}`}>
            Shortcuts
          </div>
          <button
            onClick={() => {
              setActiveTab("institutes");
              if (vault.institutes[0]) startEditing(vault.institutes[0]);
            }}
            className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left transition ${
              dark ? "text-zinc-300 hover:bg-zinc-800" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Update Institute</span>
          </button>
          <button
            onClick={() => window.print()}
            className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left transition ${
              dark ? "text-zinc-300 hover:bg-zinc-800" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Printer className="h-4 w-4 shrink-0" />
            <span>Print / PDF</span>
          </button>
          <button
            onClick={handleExportJson}
            className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left transition ${
              dark ? "text-zinc-300 hover:bg-zinc-800" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>Backup Data</span>
          </button>
        </nav>
      </aside>

      <main className="flex-1 min-w-0 px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-5">
          {/* Clean Header with Exact Last Updated Date & Time */}
          <header
            className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b pb-4 ${
              dark ? "border-zinc-800" : "border-slate-200"
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                  Ph.D. Applications &amp; Outreach
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    dark
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  Last Updated: {formatLastUpdated(vault.lastSynced)}
                </span>
              </div>
              <p
                className={`text-xs sm:text-sm mt-1 ${
                  dark ? "text-zinc-400" : "text-slate-600"
                }`}
              >
                {vault.candidate.name} • Sorted by NIRF Rank • {vault.candidate.profile}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <button
                onClick={toggleTheme}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  dark
                    ? "border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200"
                    : "border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
                }`}
              >
                {dark ? (
                  <>
                    <Sun className="h-3.5 w-3.5" /> Light
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" /> Dark
                  </>
                )}
              </button>
              <button
                onClick={() => window.print()}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  dark
                    ? "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"
                    : "border-slate-300 bg-white hover:bg-slate-100"
                }`}
              >
                <Printer className="h-3.5 w-3.5" />
                Print / PDF
              </button>
              <button
                onClick={handleExportJson}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  dark
                    ? "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"
                    : "border-slate-300 bg-white hover:bg-slate-100"
                }`}
              >
                <Download className="h-3.5 w-3.5" />
                Backup
              </button>
              <button
                onClick={() => void handleResetToSynced()}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  dark
                    ? "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"
                    : "border-slate-300 bg-white hover:bg-slate-100"
                }`}
                title="Restore latest synced data"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                onClick={handleLock}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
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

          {/* 4 KPI Summary Cards */}
          {stats && (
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

          {/* Application Pipeline (Workflow Stages) */}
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

          {/* Navigation Tabs & Search */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "highlights", label: `Active Leads (${visibleActiveLeads.length})` },
                { id: "institutes", label: "30 Institutes (NIRF)" },
                { id: "professors", label: `Full-Time Ph.D. (${vault.professors.length})` },
                { id: "part_time", label: `Part-Time Ph.D. (${vault.partTimeProfessors?.length ?? 0})` },
                { id: "foreign", label: `Foreign (${vault.foreignOutreach?.length ?? 0})` },
                { id: "admissions", label: "Admissions" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() =>
                    setActiveTab(tab.id as typeof activeTab)
                  }
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                    activeTab === tab.id
                      ? dark
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-900 text-white"
                      : dark
                        ? "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
                        : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab !== "admissions" && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search
                    className={`h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 ${
                      dark ? "text-zinc-500" : "text-slate-400"
                    }`}
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search institute, contact, note..."
                    className={`w-60 rounded-lg border pl-9 pr-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none ${
                      dark
                        ? "border-zinc-800 bg-zinc-900 text-zinc-100 placeholder-zinc-500"
                        : "border-slate-300 bg-white text-slate-900 placeholder-slate-400"
                    }`}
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

          {/* TAB 1: Active Leads (Rich CRM Pipeline Cards) */}
          {activeTab === "highlights" && (
            <div className="grid gap-4 md:grid-cols-2">
              {visibleActiveLeads.map((lead) => {
                const stage = getInstituteStage(lead);
                const matchingProfs = vault.professors
                  .filter((p) => p.nirfRank === lead.rank && p.replied)
                  .slice(0, 3);

                return (
                  <div
                    key={lead.rank}
                    className={`rounded-xl border p-5 space-y-4 ${getCardAccentBorder(
                      lead.priority,
                      stage
                    )} ${
                      dark
                        ? "border-zinc-800 bg-zinc-900/70"
                        : "border-slate-200 bg-white shadow-xs"
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                            dark
                              ? "border-zinc-700 bg-zinc-800 text-emerald-400"
                              : "border-slate-200 bg-slate-50 text-slate-700"
                          }`}
                        >
                          {lead.shortName.slice(0, 5)}
                        </div>
                        <div>
                          <h2 className="text-base font-bold leading-snug">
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
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium shrink-0 ${getBadgeClass(
                          lead.priority,
                          dark
                        )}`}
                      >
                        {lead.status}
                      </span>
                    </div>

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
                                setProfNoteDraft(prof.summary);
                                setCopiedEmail(false);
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
                  </div>
                );
              })}
            </div>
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
                      setProfNoteDraft(prof.summary);
                      setCopiedEmail(false);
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
                        setProfNoteDraft(prof.summary);
                        setCopiedEmail(false);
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
                        {prof.nirfRank > 0 && (
                          <div
                            className={`text-[11px] ${
                              dark ? "text-zinc-500" : "text-slate-500"
                            }`}
                          >
                            NIRF #{prof.nirfRank}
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
          </div>
        )}

        {/* TAB 5: Foreign Outreach (41) */}
        {activeTab === "foreign" && (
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
                  <th className="px-4 py-3 font-medium">#</th>
                  <th className="px-4 py-3 font-medium">Country</th>
                  <th className="px-4 py-3 font-medium">University</th>
                  <th className="px-4 py-3 font-medium">Professor</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Research Focus</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y ${
                  dark ? "divide-zinc-800/70" : "divide-slate-100"
                }`}
              >
                {(vault.foreignOutreach ?? [])
                  .filter((f) => {
                    const q = search.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      f.country.toLowerCase().includes(q) ||
                      f.university.toLowerCase().includes(q) ||
                      f.professor.toLowerCase().includes(q) ||
                      f.email.toLowerCase().includes(q) ||
                      f.focus.toLowerCase().includes(q)
                    );
                  })
                  .map((f) => (
                    <tr
                      key={f.id}
                      className={`align-top ${
                        dark ? "hover:bg-zinc-900/60" : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="px-4 py-3 font-mono">{f.id}</td>
                      <td className="px-4 py-3">{f.country}</td>
                      <td className="px-4 py-3 font-medium">{f.university}</td>
                      <td className="px-4 py-3">{f.professor}</td>
                      <td className="px-4 py-3">
                        <a
                          href={`mailto:${f.email}`}
                          className="inline-flex items-center gap-1 text-sky-500 hover:underline font-mono text-[11px]"
                        >
                          <Mail className="h-3 w-3" />
                          {f.email}
                        </a>
                      </td>
                      <td
                        className={`px-4 py-3 max-w-xs ${
                          dark ? "text-zinc-300" : "text-slate-700"
                        }`}
                      >
                        {f.focus}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] ${
                            dark
                              ? "border-sky-500/30 bg-sky-500/15 text-sky-300"
                              : "border-sky-200 bg-sky-50 text-sky-700"
                          }`}
                        >
                          {f.status}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 5: Admissions */}
        {activeTab === "admissions" && (
          <div className="grid gap-4 md:grid-cols-2">
            {vault.formalAdmissions.map((item) => (
              <div
                key={item.institute}
                className={`rounded-xl border p-5 space-y-2 ${
                  dark
                    ? "border-zinc-800 bg-zinc-900/60"
                    : "border-slate-200 bg-white shadow-xs"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold">{item.institute}</h3>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] ${
                      dark
                        ? "border-sky-500/30 bg-sky-500/15 text-sky-300"
                        : "border-sky-200 bg-sky-50 text-sky-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <div
                  className={`text-xs ${
                    dark ? "text-zinc-400" : "text-slate-500"
                  }`}
                >
                  {item.date} • Ref: <code>{item.reference}</code>
                </div>
                <p
                  className={`text-xs leading-relaxed ${
                    dark ? "text-zinc-300" : "text-slate-700"
                  }`}
                >
                  {item.details}
                </p>
              </div>
            ))}
          </div>
        )}
        </div>
      </main>

      {/* Professor Profile & Email Thread Modal */}
      {selectedProf && (() => {
        const { prof, track } = selectedProf;
        const text = `${prof.status} ${prof.summary}`.toLowerCase();
        const followUpSent = text.includes("follow-up") || text.includes("followup");
        const replyThanked = text.includes("thanked") || text.includes("replied dec") || text.includes("replied nov");
        const emailsSentCount = (prof.bounced ? 1 : 1) + (followUpSent ? 1 : 0) + (replyThanked ? 1 : 0);

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs print:hidden"
            onClick={() => setSelectedProf(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl rounded-2xl border p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto ${
                dark ? "border-zinc-800 bg-zinc-900 text-zinc-100" : "border-slate-200 bg-white text-slate-900"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        track === "Full-Time Ph.D."
                          ? "border-indigo-500/30 bg-indigo-500/15 text-indigo-500"
                          : "border-violet-500/30 bg-violet-500/15 text-violet-500"
                      }`}
                    >
                      {track}
                    </span>
                    {prof.nirfRank > 0 && (
                      <span className={`text-xs font-mono ${dark ? "text-zinc-400" : "text-slate-500"}`}>
                        NIRF #{prof.nirfRank} • Score {prof.nirfScore.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold mt-1">{prof.professor}</h2>
                  <p className={`text-xs mt-0.5 ${dark ? "text-zinc-400" : "text-slate-600"}`}>
                    {prof.dept} • {prof.institute}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedProf(null)}
                  className={`rounded-lg p-1.5 ${dark ? "hover:bg-zinc-800 text-zinc-400" : "hover:bg-slate-100 text-slate-500"}`}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Email & Stats Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className={`rounded-xl border p-3 ${dark ? "border-zinc-800 bg-zinc-950/60" : "border-slate-200 bg-slate-50"}`}>
                  <div className={`text-[11px] ${dark ? "text-zinc-400" : "text-slate-500"}`}>Emails Sent</div>
                  <div className="text-lg font-bold mt-0.5 inline-flex items-center gap-1.5">
                    <Send className="h-4 w-4 text-sky-500" />
                    {emailsSentCount} {emailsSentCount === 1 ? "email" : "emails"}
                  </div>
                  <div className={`text-[11px] mt-0.5 ${dark ? "text-zinc-500" : "text-slate-500"}`}>
                    Initial: {prof.dateSent}
                  </div>
                </div>

                <div className={`rounded-xl border p-3 ${dark ? "border-zinc-800 bg-zinc-950/60" : "border-slate-200 bg-slate-50"}`}>
                  <div className={`text-[11px] ${dark ? "text-zinc-400" : "text-slate-500"}`}>Reply Status</div>
                  <div className={`text-sm font-bold mt-1 ${prof.replied ? "text-emerald-500" : prof.bounced ? "text-rose-500" : "text-amber-500"}`}>
                    {prof.replied ? "Replied" : prof.bounced ? "Bounced" : "Awaiting Reply"}
                  </div>
                  <div className={`text-[11px] mt-0.5 truncate ${dark ? "text-zinc-400" : "text-slate-500"}`}>
                    {prof.status}
                  </div>
                </div>

                <div className={`rounded-xl border p-3 ${dark ? "border-zinc-800 bg-zinc-950/60" : "border-slate-200 bg-slate-50"}`}>
                  <div className={`text-[11px] ${dark ? "text-zinc-400" : "text-slate-500"}`}>Contact Email</div>
                  <a
                    href={`mailto:${prof.email}`}
                    className="mt-1 block truncate text-xs font-mono text-sky-500 hover:underline"
                  >
                    {prof.email}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(prof.email);
                      setCopiedEmail(true);
                    }}
                    className="mt-1 text-[11px] font-medium text-emerald-500 hover:underline"
                  >
                    {copiedEmail ? "Copied!" : "Copy Email"}
                  </button>
                </div>
              </div>

              {/* Full Reply & Thread Details */}
              <div className={`rounded-xl border p-4 space-y-2 ${dark ? "border-zinc-800 bg-zinc-950/70" : "border-slate-200 bg-slate-50/70"}`}>
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-emerald-500" />
                  Reply &amp; Thread Summary
                </div>
                <p className={`text-xs leading-relaxed ${dark ? "text-zinc-300" : "text-slate-700"}`}>
                  {prof.summary}
                </p>
              </div>

              {/* Quick Local Note Update */}
              <div className="space-y-2">
                <label className={`block text-xs font-semibold ${dark ? "text-zinc-300" : "text-slate-700"}`}>
                  Update Notes / Latest Reply (saved locally)
                </label>
                <textarea
                  rows={3}
                  value={profNoteDraft}
                  onChange={(e) => setProfNoteDraft(e.target.value)}
                  className={`w-full rounded-xl border p-3 text-xs focus:border-emerald-500 focus:outline-none ${
                    dark ? "border-zinc-800 bg-zinc-950 text-zinc-100" : "border-slate-300 bg-white text-slate-900"
                  }`}
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProf(null)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                      dark ? "border-zinc-700 hover:bg-zinc-800" : "border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!vault) return;
                      const key = track === "Full-Time Ph.D." ? "professors" : "partTimeProfessors";
                      const list = (vault[key] ?? []).map((item) =>
                        item.id === prof.id ? { ...item, summary: profNoteDraft } : item
                      );
                      persistVault({
                        ...vault,
                        lastSynced: new Date().toISOString(),
                        [key]: list,
                      });
                      setSelectedProf({
                        prof: { ...prof, summary: profNoteDraft },
                        track,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Note
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
