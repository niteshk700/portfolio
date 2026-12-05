"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Printer,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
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
const SESSION_PASS_KEY = "nitesh_phd_vault_session_v1";

interface BruteForceGuard {
  failures: number;
  lockedUntil: number;
}

const PRIORITY_STYLES: Record<InstituteEntry["priority"], string> = {
  urgent: "bg-red-500/15 text-red-400 border-red-500/30",
  active: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  warm: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  contacted: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  pending: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
};

export default function PhdVaultPage() {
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
    "institutes" | "professors" | "admissions"
  >("institutes");
  const [search, setSearch] = useState("");
  const [instFilter, setInstFilter] = useState<
    "all" | "action" | "contacted" | "not_contacted"
  >("all");
  const [profFilter, setProfFilter] = useState<
    "all" | "replied" | "action" | "awaiting"
  >("all");
  const [editingRank, setEditingRank] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<InstituteEntry | null>(null);

  useEffect(() => {
    try {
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
          setVault(JSON.parse(savedEdits) as PhdVaultData);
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
            ? `Invalid password. Vault locked for ${Math.ceil(cooldownMs / 1000)}s.`
            : `Invalid password (${nextFailures}/3 attempts before cooldown).`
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
      // Ignore quota errors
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

  const filteredInstitutes = useMemo(() => {
    if (!vault) return [];
    const q = search.trim().toLowerCase();
    return [...vault.institutes]
      .sort((a, b) => a.rank - b.rank)
      .filter((item) => {
        if (
          instFilter === "action" &&
          !["urgent", "active", "warm"].includes(item.priority)
        ) {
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
          item.state.toLowerCase().includes(q) ||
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
        if (profFilter === "action" && !prof.actionNeeded) return false;
        if (profFilter === "awaiting" && prof.replied) return false;
        if (!q) return true;
        return (
          prof.professor.toLowerCase().includes(q) ||
          prof.institute.toLowerCase().includes(q) ||
          prof.email.toLowerCase().includes(q) ||
          prof.dept.toLowerCase().includes(q) ||
          prof.summary.toLowerCase().includes(q)
        );
      });
  }, [vault, search, profFilter]);

  const stats = useMemo(() => {
    if (!vault) return null;
    const contactedInst = vault.institutes.filter(
      (i) => i.priority !== "pending"
    ).length;
    const activeWarm = vault.institutes.filter((i) =>
      ["urgent", "active", "warm"].includes(i.priority)
    ).length;
    const replies = vault.professors.filter((p) => p.replied).length;
    const urgent = vault.professors.filter((p) => p.actionNeeded).length;
    return {
      totalInst: vault.institutes.length,
      contactedInst,
      notContactedInst: vault.institutes.length - contactedInst,
      activeWarm,
      totalProfs: vault.professors.length,
      replies,
      urgent,
    };
  }, [vault]);

  if (!vault) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-2xl backdrop-blur">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">
                Private Ph.D. Vault
              </h1>
              <p className="text-xs text-zinc-400">
                AES-256-GCM Encrypted • PBKDF2-SHA256 • Noindex
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void attemptUnlock(password);
            }}
            className="space-y-4"
            autoComplete="off"
          >
            {/* Honeypot against automated form bots */}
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
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Vault Password
              </label>
              <div className="relative">
                <input
                  id="vault-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password to decrypt..."
                  disabled={unlocking || lockSecondsLeft > 0}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 pr-11 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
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
              <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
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
                ? "Decrypting Vault..."
                : lockSecondsLeft > 0
                  ? `Locked (${lockSecondsLeft}s)`
                  : "Unlock Ph.D. Tracker"}
            </button>
          </form>

          <p className="mt-5 text-[11px] leading-relaxed text-zinc-500">
            This route is excluded from search engines (`noindex, nofollow`) and
            the public portfolio navigation. All records remain encrypted until
            decrypted locally in your browser.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 px-4 py-6 sm:px-8 print:bg-white print:text-black">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800 pb-5 print:border-zinc-300">
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium mb-1 print:text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              <span>Private Encrypted Tracker • Sorted by NIRF Rank</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              {vault.candidate.name} — Ph.D. Outreach Vault
            </h1>
            <p className="text-xs text-zinc-400 mt-1 print:text-zinc-600">
              {vault.candidate.researchArea} | Last Synced:{" "}
              {new Date(vault.lastSynced).toLocaleString()}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>
            <button
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
            <button
              onClick={() => void handleResetToSynced()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300"
              title="Discard local browser edits and restore synced snapshot"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Edits
            </button>
            <button
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600/20 border border-red-500/30 hover:bg-red-600/30 px-3 py-1.5 text-xs font-medium text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Lock Vault
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        {stats && (
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5">
              <div className="text-xs text-zinc-400">NIRF Institutes</div>
              <div className="mt-1 text-2xl font-bold">{stats.totalInst}</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5">
              <div className="text-xs text-zinc-400">Contacted</div>
              <div className="mt-1 text-2xl font-bold text-sky-400">
                {stats.contactedInst}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5">
              <div className="text-xs text-zinc-400">Active / Warm</div>
              <div className="mt-1 text-2xl font-bold text-emerald-400">
                {stats.activeWarm}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5">
              <div className="text-xs text-zinc-400">Not Contacted</div>
              <div className="mt-1 text-2xl font-bold text-zinc-400">
                {stats.notContactedInst}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5">
              <div className="text-xs text-zinc-400">Profs Emailed</div>
              <div className="mt-1 text-2xl font-bold">
                {stats.totalProfs}{" "}
                <span className="text-xs font-normal text-emerald-400">
                  ({stats.replies} replies)
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5">
              <div className="text-xs text-red-300">Reply Needed</div>
              <div className="mt-1 text-2xl font-bold text-red-400">
                {stats.urgent}
              </div>
            </div>
          </section>
        )}

        {/* Urgent Banner */}
        <section className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-start gap-2.5 text-sm">
            <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-red-300">
                Urgent Action:
              </span>{" "}
              <span className="text-zinc-200">
                <strong>Prof. Urbi Chatterjee</strong> (IIT Kanpur,{" "}
                <code>urbic@cse.iitk.ac.in</code>) asked on Dec 2:{" "}
                <em>&ldquo;Did you apply this winter in our department?&rdquo;</em>
              </span>
            </div>
          </div>
          <span className="text-xs text-emerald-300 shrink-0">
            IITH Call (5 Dec): Follow-up Pending
          </span>
        </section>

        {/* Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab("institutes")}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                activeTab === "institutes"
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
              }`}
            >
              30 NIRF Institutes
            </button>
            <button
              onClick={() => setActiveTab("professors")}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                activeTab === "professors"
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
              }`}
            >
              44 Professors (NIRF Sorted)
            </button>
            <button
              onClick={() => setActiveTab("admissions")}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                activeTab === "admissions"
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
              }`}
            >
              Admissions & Earlier 2026
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search institute, professor, city..."
                className="w-64 rounded-lg border border-zinc-800 bg-zinc-900 pl-9 pr-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {activeTab === "institutes" && (
              <select
                value={instFilter}
                onChange={(e) =>
                  setInstFilter(e.target.value as typeof instFilter)
                }
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-200"
              >
                <option value="all">All (30)</option>
                <option value="action">Urgent / Active / Warm</option>
                <option value="contacted">All Contacted</option>
                <option value="not_contacted">Not Contacted</option>
              </select>
            )}

            {activeTab === "professors" && (
              <select
                value={profFilter}
                onChange={(e) =>
                  setProfFilter(e.target.value as typeof profFilter)
                }
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-200"
              >
                <option value="all">All (44)</option>
                <option value="replied">Replied (15)</option>
                <option value="action">Action Needed</option>
                <option value="awaiting">Awaiting Reply</option>
              </select>
            )}
          </div>
        </div>

        {/* Tab 1: 30 NIRF Institutes */}
        {activeTab === "institutes" && (
          <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/40">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 bg-zinc-900 text-zinc-400">
                <tr>
                  <th className="px-3 py-3 font-medium">NIRF</th>
                  <th className="px-3 py-3 font-medium">Institute</th>
                  <th className="px-3 py-3 font-medium">Score</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Faculty / Contact</th>
                  <th className="px-3 py-3 font-medium">Response / Review</th>
                  <th className="px-3 py-3 font-medium">Next Follow-up</th>
                  <th className="px-3 py-3 font-medium print:hidden">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filteredInstitutes.map((inst) => {
                  const isEditing = editingRank === inst.rank && editDraft;
                  return (
                    <tr
                      key={inst.rank}
                      className="hover:bg-zinc-900/60 align-top"
                    >
                      <td className="px-3 py-3 font-mono font-semibold text-zinc-300">
                        #{inst.rank}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-medium text-zinc-100">
                          {inst.institute}
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          {inst.city}, {inst.state}
                        </div>
                      </td>
                      <td className="px-3 py-3 font-mono text-zinc-300">
                        {inst.score.toFixed(2)}
                      </td>
                      <td className="px-3 py-3">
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
                              className="w-36 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs"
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
                              className="w-36 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs"
                            >
                              <option value="urgent">Urgent</option>
                              <option value="active">Active</option>
                              <option value="warm">Warm</option>
                              <option value="contacted">Contacted</option>
                              <option value="pending">Not Contacted</option>
                            </select>
                          </div>
                        ) : (
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${PRIORITY_STYLES[inst.priority]}`}
                          >
                            {inst.status}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 max-w-[220px] text-zinc-300">
                        {isEditing ? (
                          <textarea
                            rows={2}
                            value={editDraft.faculty}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                faculty: e.target.value,
                              })
                            }
                            className="w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs"
                          />
                        ) : (
                          inst.faculty || "—"
                        )}
                      </td>
                      <td className="px-3 py-3 max-w-[280px] text-zinc-300">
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
                            className="w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs"
                          />
                        ) : (
                          <div>
                            <div>{inst.response || "—"}</div>
                            {inst.remarks && (
                              <div className="mt-1 text-[11px] text-zinc-500">
                                Note: {inst.remarks}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-zinc-300">
                        {isEditing ? (
                          <input
                            value={editDraft.nextFollowUp}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                nextFollowUp: e.target.value,
                              })
                            }
                            className="w-32 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs"
                          />
                        ) : (
                          inst.nextFollowUp || "—"
                        )}
                      </td>
                      <td className="px-3 py-3 print:hidden">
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
                              className="rounded bg-zinc-800 p-1.5 text-zinc-300 hover:bg-zinc-700"
                              title="Cancel"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => startEditing(inst)}
                            className="rounded border border-zinc-700 p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                            title="Edit row"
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

        {/* Tab 2: 44 Professors (NIRF Sorted) */}
        {activeTab === "professors" && (
          <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/40">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 bg-zinc-900 text-zinc-400">
                <tr>
                  <th className="px-3 py-3 font-medium">NIRF</th>
                  <th className="px-3 py-3 font-medium">Institute</th>
                  <th className="px-3 py-3 font-medium">Professor</th>
                  <th className="px-3 py-3 font-medium">Email</th>
                  <th className="px-3 py-3 font-medium">Sent</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filteredProfessors.map((prof) => (
                  <tr
                    key={prof.id}
                    className="hover:bg-zinc-900/60 align-top"
                  >
                    <td className="px-3 py-3 font-mono text-zinc-400">
                      #{prof.nirfRank}
                    </td>
                    <td className="px-3 py-3 font-medium text-zinc-200">
                      {prof.institute}
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium text-zinc-100">
                        {prof.professor}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {prof.dept}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <a
                        href={`mailto:${prof.email}`}
                        className="inline-flex items-center gap-1 text-sky-400 hover:underline font-mono text-[11px]"
                      >
                        <Mail className="h-3 w-3" />
                        {prof.email}
                      </a>
                    </td>
                    <td className="px-3 py-3 text-zinc-400 whitespace-nowrap">
                      {prof.dateSent}
                    </td>
                    <td className="px-3 py-3">
                      {prof.actionNeeded ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/15 px-2.5 py-0.5 text-[11px] font-medium text-red-300">
                          <AlertTriangle className="h-3 w-3" />
                          {prof.status}
                        </span>
                      ) : prof.replied ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          {prof.status}
                        </span>
                      ) : (
                        <span className="inline-block rounded-full border border-zinc-700 bg-zinc-800/70 px-2.5 py-0.5 text-[11px] text-zinc-400">
                          {prof.status}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 max-w-sm text-zinc-300">
                      {prof.summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Admissions & Earlier 2026 */}
        {activeTab === "admissions" && (
          <div className="grid gap-4 md:grid-cols-2">
            {vault.formalAdmissions.map((item) => (
              <div
                key={item.institute}
                className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-zinc-100">
                    {item.institute}
                  </h3>
                  <span className="rounded-full border border-sky-500/30 bg-sky-500/15 px-2.5 py-0.5 text-[11px] text-sky-300">
                    {item.status}
                  </span>
                </div>
                <div className="text-xs text-zinc-400">
                  {item.date} • Ref: <code>{item.reference}</code>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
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
