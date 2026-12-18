"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, Calendar, CheckCircle2, Circle, Target, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface GateSubject {
  id: string;
  dates: string;
  days: number;
  phase: "Phase 1: UGC-NET Overlap" | "Phase 2: GATE-Heavy";
  folder: string;
  pages: string;
  target: string;
  focus: string;
}

const GATE_SUBJECTS: GateSubject[] = [
  {
    id: "ga",
    dates: "Dec 15 – Dec 16",
    days: 2,
    phase: "Phase 1: UGC-NET Overlap",
    folder: "01 General Aptitude",
    pages: "55 + PW",
    target: "14 / 15",
    focus: "Quant shortcuts, DI, Spatial Aptitude, Verbal + Vol 1 GA PYQs",
  },
  {
    id: "dbms",
    dates: "Dec 17 – Dec 18",
    days: 2,
    phase: "Phase 1: UGC-NET Overlap",
    folder: "07 DBMS",
    pages: "52 + PW",
    target: "8 / 9",
    focus: "SQL, Relational Algebra, Normalization, B/B+ Trees + Vol 2 PYQs",
  },
  {
    id: "os",
    dates: "Dec 19 – Dec 20",
    days: 2,
    phase: "Phase 1: UGC-NET Overlap",
    folder: "04 Operating Systems",
    pages: "85 + PW",
    target: "9 / 11",
    focus: "CPU Scheduling, Semaphores, Deadlocks, Virtual Memory + Vol 2 PYQs",
  },
  {
    id: "toc",
    dates: "Dec 21 – Dec 22",
    days: 2,
    phase: "Phase 1: UGC-NET Overlap",
    folder: "06 Theory of Computation",
    pages: "74 + PW",
    target: "8–9 / 10",
    focus: "DFA/NFA, Regex, CFG, PDA, Turing Machines, Decidability + Vol 2 PYQs",
  },
  {
    id: "cn",
    dates: "Dec 23 – Dec 25",
    days: 3,
    phase: "Phase 1: UGC-NET Overlap",
    folder: "08 Computer Networks",
    pages: "178 + PW",
    target: "8 / 10",
    focus: "Sliding Window, IPv4 Subnetting/CIDR, Routing, TCP Congestion + Vol 2 PYQs",
  },
  {
    id: "cd",
    dates: "Dec 26 – Dec 27",
    days: 2,
    phase: "Phase 1: UGC-NET Overlap",
    folder: "09 Compiler Design",
    pages: "84 + PW",
    target: "5 / 6",
    focus: "Lexical, First/Follow, LL(1)/LR Parsing, SDT, 3-Address Code + Vol 2 PYQs",
  },
  {
    id: "pds",
    dates: "Dec 28 – Dec 30",
    days: 3,
    phase: "Phase 2: GATE-Heavy",
    folder: "03 Programming DS and Algorithms",
    pages: "210 + PW",
    target: "15–16 / 18",
    focus: "C Pointers, Recursion, Trees/Heaps/Graphs, Greedy & DP + Vol 2 PYQs",
  },
  {
    id: "coa",
    dates: "Dec 31 – Jan 2",
    days: 3,
    phase: "Phase 2: GATE-Heavy",
    folder: "05 Computer Organization and Digital Logic",
    pages: "358 + PW",
    target: "12–13 / 15",
    focus: "Digital Logic (K-Maps, Sequential), Cache Mapping, Pipelining + Vol 2 PYQs",
  },
  {
    id: "math",
    dates: "Jan 3 – Jan 5",
    days: 3,
    phase: "Phase 2: GATE-Heavy",
    folder: "02 Engineering and Discrete Math",
    pages: "375 + PW",
    target: "12–13 / 15",
    focus: "Linear Algebra, Calculus, Probability, Logic, Graph Theory + Vol 1 PYQs",
  },
];

const STORAGE_GATE_KEY = "nitesh_gate_2027_progress_v1";

export function GateSection() {
  const [doneIds, setDoneIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_GATE_KEY);
      if (raw) setDoneIds(JSON.parse(raw) as string[]);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleDone = (id: string) => {
    const next = doneIds.includes(id)
      ? doneIds.filter((x) => x !== id)
      : [...doneIds, id];
    setDoneIds(next);
    try {
      localStorage.setItem(STORAGE_GATE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const pct = Math.round((doneIds.length / GATE_SUBJECTS.length) * 100);

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Target Score</CardDescription>
            <CardTitle className="text-2xl font-bold text-orange-500 flex items-center gap-2">
              <Target className="h-5 w-5" /> 80+ / 100
            </CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground">
            Top ~100–200 AIR • Direct IIT/IISc Ph.D.
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Syllabus Progress</CardDescription>
            <CardTitle className="text-2xl font-bold text-emerald-500">
              {doneIds.length} / {GATE_SUBJECTS.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground">
            {pct}% subjects completed
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Syllabus Window</CardDescription>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Calendar className="h-4 w-4 text-sky-500" /> Dec 15 – Jan 5
            </CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground">
            22 days (2d short / 3d long)
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Mocks &amp; PYQs</CardDescription>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" /> Jan 6 – Exam
            </CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground">
            GATEOverflow 2026 Vol 1 &amp; 2 + Mocks
          </CardContent>
        </Card>
      </div>

      {/* Subject-Wise Interactive Checklist */}
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-orange-500" />
                UGC-NET Aligned Date-Wise GATE CSE Plan
              </CardTitle>
              <CardDescription className="text-xs mt-1">
                Click any subject row to mark it completed • Folder: <code>/Volumes/Nitesh Drive/Nitesh /gate/01 Subject Wise Study Pack/</code>
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-xs">
              58–62 High-Accuracy Attempts
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="divide-y divide-border p-0">
          {GATE_SUBJECTS.map((sub) => {
            const isDone = doneIds.includes(sub.id);
            return (
              <div
                key={sub.id}
                role="button"
                tabIndex={0}
                onClick={() => toggleDone(sub.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleDone(sub.id);
                  }
                }}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 cursor-pointer transition hover:bg-muted/50 ${
                  isDone ? "opacity-65" : ""
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground" />
                    )}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-sm font-semibold ${isDone ? "line-through" : ""}`}>
                        {sub.folder}
                      </span>
                      <Badge variant={sub.days === 3 ? "default" : "secondary"} className="text-[10px]">
                        {sub.dates} ({sub.days}d)
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        {sub.phase}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{sub.focus}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 pl-8 sm:pl-0">
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {sub.pages}
                  </span>
                  <Badge variant="secondary" className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                    Target: {sub.target}
                  </Badge>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
