"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Moon,
  Printer,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { ENCRYPTED_PHD_VAULT } from "@/data/phd-vault-encrypted";
import {
  decryptVault,
  type InstituteEntry,
  type PhdVaultData,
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
  return (
    <main
      className={`min-h-screen px-4 py-6 sm:px-8 transition-colors print:bg-white print:text-black ${
        dark ? "bg-zinc-950 text-zinc-100" : "bg-slate-50 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Clean Header */}
        <header
          className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-5 ${
            dark ? "border-zinc-800" : "border-slate-200"
          }`}
        >
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Ph.D. Applications & Outreach
            </h1>
            <p
              className={`text-sm mt-1 ${
                dark ? "text-zinc-400" : "text-slate-600"
              }`}
            >
              {vault.candidate.name} • Sorted by NIRF Rank • Updated{" "}
              {new Date(vault.lastSynced).toLocaleDateString()}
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

        {/* Simple 4-Card Summary */}
        {stats && (
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div
              className={`rounded-xl border p-4 ${
                dark
                  ? "border-zinc-800 bg-zinc-900/70"
                  : "border-slate-200 bg-white shadow-xs"
              }`}
            >
              <div
                className={`text-xs ${
                  dark ? "text-zinc-400" : "text-slate-500"
                }`}
              >
                Active & Warm Leads
              </div>
              <div className="mt-1 text-2xl font-bold text-emerald-500">
                {stats.activeWarm}
              </div>
            </div>
            <div
              className={`rounded-xl border p-4 ${
                dark
                  ? "border-zinc-800 bg-zinc-900/70"
                  : "border-slate-200 bg-white shadow-xs"
              }`}
            >
              <div
                className={`text-xs ${
                  dark ? "text-zinc-400" : "text-slate-500"
                }`}
              >
                Institutes Contacted
              </div>
              <div className="mt-1 text-2xl font-bold">
                {stats.contactedInst}{" "}
                <span
                  className={`text-sm font-normal ${
                    dark ? "text-zinc-500" : "text-slate-400"
                  }`}
                >
                  / {stats.totalInst}
                </span>
              </div>
            </div>
            <div
              className={`rounded-xl border p-4 ${
                dark
                  ? "border-zinc-800 bg-zinc-900/70"
                  : "border-slate-200 bg-white shadow-xs"
              }`}
            >
              <div
                className={`text-xs ${
                  dark ? "text-zinc-400" : "text-slate-500"
                }`}
              >
                Full-Time Ph.D. (India)
              </div>
              <div className="mt-1 text-2xl font-bold text-sky-500">
                {stats.replies}{" "}
                <span
                  className={`text-sm font-normal ${
                    dark ? "text-zinc-500" : "text-slate-400"
                  }`}
                >
                  / {stats.totalProfs} replied
                </span>
              </div>
            </div>
            <div
              className={`rounded-xl border p-4 ${
                dark
                  ? "border-zinc-800 bg-zinc-900/70"
                  : "border-slate-200 bg-white shadow-xs"
              }`}
            >
              <div
                className={`text-xs ${
                  dark ? "text-zinc-400" : "text-slate-500"
                }`}
              >
                Part-Time Ph.D. (India)
              </div>
              <div className="mt-1 text-2xl font-bold text-indigo-500">
                {stats.ptReplies}{" "}
                <span
                  className={`text-sm font-normal ${
                    dark ? "text-zinc-500" : "text-slate-400"
                  }`}
                >
                  / {stats.totalPartTime} ({stats.ptDelivered} delivered)
                </span>
              </div>
            </div>
          </section>
        )}

        {/* Simple Navigation Tabs & Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "highlights", label: "Active Leads" },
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
                    ? "bg-emerald-600 text-white"
                    : dark
                      ? "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab !== "highlights" && activeTab !== "admissions" && (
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
                  placeholder="Search..."
                  className={`w-56 rounded-lg border pl-9 pr-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none ${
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

        {/* TAB 1: Active Leads (Easy Card View) */}
        {activeTab === "highlights" && (
          <div className="grid gap-4 md:grid-cols-2">
            {activeLeads.map((lead) => (
              <div
                key={lead.rank}
                className={`rounded-xl border p-5 space-y-3 ${
                  dark
                    ? "border-zinc-800 bg-zinc-900/60"
                    : "border-slate-200 bg-white shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div
                      className={`text-xs font-medium ${
                        dark ? "text-zinc-400" : "text-slate-500"
                      }`}
                    >
                      NIRF #{lead.rank} • Score {lead.score.toFixed(2)}
                    </div>
                    <h2 className="text-base font-semibold mt-0.5">
                      {lead.institute}
                    </h2>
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

                <div
                  className={`text-xs ${
                    dark ? "text-zinc-300" : "text-slate-700"
                  }`}
                >
                  <span className="font-medium">Contact:</span> {lead.faculty}
                </div>

                <div
                  className={`rounded-lg p-3 text-xs leading-relaxed ${
                    dark
                      ? "bg-zinc-950/70 text-zinc-300"
                      : "bg-slate-50 text-slate-700"
                  }`}
                >
                  {lead.response}
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-500">
                    <Clock className="h-3.5 w-3.5" />
                    Next: {lead.nextFollowUp || "TBD"}
                  </span>
                  <button
                    onClick={() => {
                      setActiveTab("institutes");
                      startEditing(lead);
                    }}
                    className={`inline-flex items-center gap-1 text-xs hover:underline ${
                      dark ? "text-zinc-400" : "text-slate-500"
                    }`}
                  >
                    <Edit3 className="h-3 w-3" /> Update
                  </button>
                </div>
              </div>
            ))}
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
                    className={`align-top ${
                      dark ? "hover:bg-zinc-900/60" : "hover:bg-slate-50"
                    }`}
                  >
                    <td className="px-4 py-3 font-mono">#{prof.nirfRank}</td>
                    <td className="px-4 py-3 font-medium">{prof.institute}</td>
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
                      className={`align-top ${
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
  );
}
