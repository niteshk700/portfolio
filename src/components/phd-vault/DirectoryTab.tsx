"use client";

import React from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";
import type { PhdVaultData, ProfessorEntry } from "@/lib/phd-vault-crypto";
import { getEmailCountForProf } from "./vault-helpers";

interface DirectoryTabProps {
  vault: PhdVaultData;
  search: string;
  dark: boolean;
  onSelectProf: (prof: ProfessorEntry, track: "Full-Time Ph.D." | "Part-Time Ph.D.") => void;
}

export function DirectoryTab({
  vault,
  search,
  dark,
  onSelectProf,
}: DirectoryTabProps) {
  const q = search.trim().toLowerCase();

  const combined = [
    ...vault.professors.map((p) => ({ prof: p, track: "Full-Time Ph.D." as const })),
    ...(vault.partTimeProfessors ?? []).map((p) => ({
      prof: p,
      track: "Part-Time Ph.D." as const,
    })),
  ].sort((a, b) => (a.prof.nirfRank || 999) - (b.prof.nirfRank || 999) || a.prof.id - b.prof.id)
   .filter(({ prof, track }) => {
    if (!q) return true;
    return (
      prof.professor.toLowerCase().includes(q) ||
      prof.institute.toLowerCase().includes(q) ||
      prof.dept.toLowerCase().includes(q) ||
      prof.email.toLowerCase().includes(q) ||
      prof.summary.toLowerCase().includes(q) ||
      track.toLowerCase().includes(q)
    );
  });

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {combined.map(({ prof, track }) => {
        const { sentCount } = getEmailCountForProf(prof);
        return (
          <button
            key={`${track}-${prof.id}`}
            type="button"
            onClick={() => onSelectProf(prof, track)}
            className={`text-left rounded-xl border p-4 space-y-2.5 transition hover:-translate-y-0.5 ${
              dark
                ? "border-zinc-800 bg-zinc-900/70 hover:border-zinc-700"
                : "border-slate-200 bg-white shadow-xs hover:border-slate-300"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-sm text-sky-600 dark:text-sky-400">
                  {prof.professor}
                </div>
                <div className={`text-[11px] ${dark ? "text-zinc-400" : "text-slate-500"}`}>
                  {prof.dept} • {prof.institute}
                </div>
              </div>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-medium shrink-0 ${
                  track === "Full-Time Ph.D."
                    ? "border-indigo-500/30 bg-indigo-500/15 text-indigo-500"
                    : "border-violet-500/30 bg-violet-500/15 text-violet-500"
                }`}
              >
                {track === "Full-Time Ph.D." ? "Full-Time" : "Part-Time"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className={`inline-flex items-center gap-1 ${dark ? "text-zinc-400" : "text-slate-500"}`}>
                <Send className="h-3 w-3 text-sky-500" />
                {sentCount} sent
              </span>
              {prof.replied ? (
                <span className="inline-flex items-center gap-1 text-emerald-500 font-medium">
                  <CheckCircle2 className="h-3 w-3" />
                  Replied
                </span>
              ) : (
                <span className={dark ? "text-zinc-500" : "text-slate-400"}>
                  {prof.bounced ? "Bounced" : "Awaiting reply"}
                </span>
              )}
              <span className={`inline-flex items-center gap-1 font-mono text-[10px] ${dark ? "text-zinc-400" : "text-slate-500"}`}>
                <Mail className="h-3 w-3" />
                {prof.email}
              </span>
            </div>

            <p className={`text-[11px] line-clamp-2 leading-relaxed ${dark ? "text-zinc-300" : "text-slate-600"}`}>
              {prof.summary}
            </p>
          </button>
        );
      })}
    </div>
  );
}
