"use client";

import React, { useEffect, useState } from "react";
import { CheckSquare, Compass, ShieldCheck, Square, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const STORAGE_NOC_KEY = "nitesh_noc_checklist_v1";

const PT_MATRIX = [
  {
    institute: "IIT Delhi",
    mode: "Part-Time",
    minCgpa: "60% / 6.0",
    exp: "Nil (0 yrs)",
    exam: "Waived",
    autumn: "Mar–Apr 2027",
    spring: "Sep–Oct 2027",
    fit: "Top Fit",
  },
  {
    institute: "IIT Roorkee",
    mode: "Part-Time (PTRS)",
    minCgpa: "60% / 6.0",
    exp: "2 yrs (hits Jun 2027)",
    exam: "Fellowship waived",
    autumn: "Mar–Apr 2027",
    spring: "Sep–Oct 2027",
    fit: "Warm Faculty",
  },
  {
    institute: "NIT Delhi",
    mode: "Part-Time",
    minCgpa: "60% / 6.5",
    exp: "Nil (0 yrs)",
    exam: "Waived",
    autumn: "Mar–Apr 2027",
    spring: "Nov–Dec 2027",
    fit: "Top Fit",
  },
  {
    institute: "DTU",
    mode: "Part-Time",
    minCgpa: "55%",
    exp: "1–2 yrs (7.0+ CGPA)",
    exam: "Interview / test",
    autumn: "May–Jun 2027",
    spring: "Oct–Nov 2027",
    fit: "NCR Waived",
  },
  {
    institute: "NSUT",
    mode: "Part-Time",
    minCgpa: "55%–60%",
    exp: "Working prof.",
    exam: "Test (NET exempt)",
    autumn: "May–Jun 2027",
    spring: "Oct 2027",
    fit: "Good Backup",
  },
  {
    institute: "IIIT-Delhi",
    mode: "Sponsored FT",
    minCgpa: "70% / 7.5",
    exp: "Sponsored role",
    exam: "Not mandatory",
    autumn: "Mar–Apr 2027",
    spring: "Oct–Nov 2027",
    fit: "Need ≥7.5 CGPA",
  },
];

const NOC_ITEMS = [
  { id: "pt_perm", label: "Explicitly permits pursuing a Part-Time Ph.D. alongside duties." },
  { id: "time_course", label: "Confirms official duties allow time for research, coursework & residency leave." },
  { id: "no_transfer", label: "States candidate will NOT be transferred to another location (IIT Delhi clause)." },
  { id: "facilities", label: "Permits/confirms availability of basic workplace research facilities (NIT Delhi / IIT Delhi)." },
  { id: "letterhead", label: "Signed on official NITRA Technical Campus letterhead by Registrar / Director." },
];

export function CareerPlanSection() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_NOC_KEY);
      if (saved) setChecked(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // ignore
    }
  }, []);

  function toggleItem(id: string) {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(STORAGE_NOC_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  return (
    <div className="space-y-5">
      {/* 3-Bucket Decision Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border bg-card shadow-xs border-l-4 border-l-emerald-500">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30" variant="outline">
                Primary India Plan
              </Badge>
              <Wallet className="h-4 w-4 text-emerald-500" />
            </div>
            <CardTitle className="text-base font-bold pt-1">NITRA AP + Part-Time Ph.D.</CardTitle>
            <CardDescription className="text-xs">~₹52k gross (~₹47k in-hand) · NCR comfort</CardDescription>
          </CardHeader>
          <CardContent className="text-xs space-y-1.5 leading-relaxed text-card-foreground/90">
            <p>• Seniors hired 2 yrs ago earn ~₹47k gross (~₹42k in-hand).</p>
            <p>• Beats Indian Ph.D. stipend net cash flow during 2–3 yr marriage timeline.</p>
            <p>• Submit 3rd-sem result to Mr. K. K. Dewan in Feb 2027; lock written AP + NOC after June 2027.</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs border-l-4 border-l-amber-500">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30" variant="outline">
                Selective Only
              </Badge>
              <Compass className="h-4 w-4 text-amber-500" />
            </div>
            <CardTitle className="text-base font-bold pt-1">Indian Project Associate</CardTitle>
            <CardDescription className="text-xs">TiHAN (Jan 9) · IIT KGP (Jan 6)</CardDescription>
          </CardHeader>
          <CardContent className="text-xs space-y-1.5 leading-relaxed text-card-foreground/90">
            <p>• Lower net savings after relocation & rent vs. staying in Ghaziabad/NCR.</p>
            <p>• Only prioritize if PI explicitly guarantees direct Ph.D. bridge or strong brand leap.</p>
            <p>• Keep IIT KGP hybrid interview active; evaluate TiHAN physical trip carefully.</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs border-l-4 border-l-indigo-500">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <Badge className="bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30" variant="outline">
                Keep Open
              </Badge>
              <ShieldCheck className="h-4 w-4 text-indigo-500" />
            </div>
            <CardTitle className="text-base font-bold pt-1">Salaried EU / Funded US Ph.D.</CardTitle>
            <CardDescription className="text-xs">TU/e · Twente · UGent · Rice · SMU</CardDescription>
          </CardHeader>
          <CardContent className="text-xs space-y-1.5 leading-relaxed text-card-foreground/90">
            <p>• EU Ph.D.s are full salaried employee contracts — no Indian stipend squeeze.</p>
            <p>• SMU SCIS (Aug 2027) open until Jan 31, 2027 — select scholarship manually.</p>
            <p>• Wait for real decisions before saying no.</p>
          </CardContent>
        </Card>
      </div>

      {/* Part-Time Ph.D. Eligibility Matrix */}
      <Card className="border-border bg-card shadow-xs overflow-hidden">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold">NCR &amp; Nearby Part-Time Ph.D. Matrix (2027)</CardTitle>
          <CardDescription className="text-xs">
            Benchmarked against M.Tech finishing June 2027 (CGPA ~7.42), UGC-NET 92.58%ile, NITRA service since June 2025.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-y border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="py-2.5 px-4 font-semibold">Institute</th>
                <th className="py-2.5 px-3 font-semibold">Mode</th>
                <th className="py-2.5 px-3 font-semibold">Min M.Tech</th>
                <th className="py-2.5 px-3 font-semibold">Post-M.Tech Exp.</th>
                <th className="py-2.5 px-3 font-semibold">GATE / NET</th>
                <th className="py-2.5 px-3 font-semibold">Autumn 2027</th>
                <th className="py-2.5 px-3 font-semibold">Spring 2027–28</th>
                <th className="py-2.5 px-4 font-semibold">Fit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {PT_MATRIX.map((row) => (
                <tr key={row.institute} className="hover:bg-muted/30 transition">
                  <td className="py-3 px-4 font-semibold whitespace-nowrap">{row.institute}</td>
                  <td className="py-3 px-3 whitespace-nowrap">{row.mode}</td>
                  <td className="py-3 px-3 font-mono whitespace-nowrap">{row.minCgpa}</td>
                  <td className="py-3 px-3 whitespace-nowrap">{row.exp}</td>
                  <td className="py-3 px-3 whitespace-nowrap">{row.exam}</td>
                  <td className="py-3 px-3 whitespace-nowrap">{row.autumn}</td>
                  <td className="py-3 px-3 whitespace-nowrap">{row.spring}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <Badge variant="outline" className="text-[10px]">
                      {row.fit}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Interactive NOC Checklist */}
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold">NITRA NOC Letterhead Checklist</CardTitle>
          <CardDescription className="text-xs">
            Verbal OK received Dec 28, 2026 (&quot;Why not beta?&quot;) — tick each clause when drafting the official signed letter.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {NOC_ITEMS.map((item) => {
            const done = !!checked[item.id];
            return (
              <button
                key={item.id}
                onClick={() => toggleItem(item.id)}
                className={`w-full text-left flex items-start gap-2.5 rounded-lg border p-3 text-xs transition ${
                  done
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
                    : "border-border/70 hover:bg-muted/40"
                }`}
              >
                {done ? (
                  <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                ) : (
                  <Square className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
                )}
                <span className={done ? "line-through opacity-80" : ""}>{item.label}</span>
              </button>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
