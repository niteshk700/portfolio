"use client";

import React from "react";
import { Activity, Calendar, CheckCircle2, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DashboardInsightsProps {
  stats: {
    activeWarm: number;
    contactedInst: number;
    totalInst: number;
    replies: number;
    totalProfs: number;
    ptDelivered: number;
    totalPartTime: number;
  };
  pipelineCounts: number[];
  pipelineLabels: string[];
}

const STAGE_COLORS = [
  "#38bdf8",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#a855f7",
  "#22c55e",
];

export function DashboardInsights({
  stats,
  pipelineCounts,
  pipelineLabels,
}: DashboardInsightsProps) {
  const totalInst = Math.max(stats.totalInst, 1);
  const completedPct = Math.round((stats.contactedInst / totalInst) * 100);
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completedPct / 100) * circumference;

  const replyPct = Math.round((stats.replies / Math.max(stats.totalProfs, 1)) * 100);

  return (
    <aside className="space-y-4 print:hidden">
      {/* Overall Progress Donut */}
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Overall Progress</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
            <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r={radius}
                stroke="currentColor"
                strokeWidth="9"
                fill="none"
                className="text-muted"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                stroke="#f97316"
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-base font-bold leading-none">{completedPct}%</span>
              <span className="text-[9px] text-muted-foreground mt-0.5">Contacted</span>
            </div>
          </div>

          <div className="flex-1 space-y-1.5 text-[11px]">
            {pipelineLabels.map((label, idx) => (
              <div key={label} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 truncate text-muted-foreground">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: STAGE_COLORS[idx] ?? "#64748b" }}
                  />
                  <span className="truncate">{label}</span>
                </span>
                <span className="font-mono font-semibold">{pipelineCounts[idx] ?? 0}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Key Highlights */}
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Target className="h-4 w-4 text-orange-500" />
            Key Highlights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>{stats.activeWarm} active &amp; warm leads</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>
              {stats.contactedInst} institutes contacted ({completedPct}% of {stats.totalInst})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>
              {stats.replies} full-time replies ({replyPct}%)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>
              {stats.ptDelivered} / {stats.totalPartTime} part-time delivered
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>4 EU PhDs submitted: UGent/imec, Chalmers, TU/e, UTwente</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>MS (3), Google (3), Meta (2), Adobe, Samsung, Qualcomm, Scale AI, HUD, Phonic</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>Harvard (3/3 LORs) &amp; Rice (2/3 LORs, $85 waived)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span>Zenodo indexed on Scholar • JSA → Array transfer</span>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Actions */}
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Calendar className="h-4 w-4 text-orange-500" />
            Upcoming Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-xs">
          {[
            { title: "Array (Elsevier): Approve transferred submission", date: "ASAP" },
            { title: "Adobe R173582 & IIT KGP Advt 102 finish", date: "ASAP" },
            { title: "Await Prof. Arup Polley (IISc) call slot", date: "Pending" },
            { title: "Rice: NITRA MOI / DET + 3rd LOR", date: "Before Jan 1" },
            { title: "Check ISI Kolkata 2027–28 prospectus", date: "End Dec" },
            { title: "KAUST Fall 2027 PhD Deadline", date: "Jan 3" },
            { title: "ISTA Austria (€0) & KIT GradExcPro (€0)", date: "Jan 8–10" },
            { title: "Monash FIT R1 Scholarship (was Feb 28)", date: "Jan 31" },
          ].map((item) => (
            <div key={item.title} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 truncate">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500 shrink-0" />
                <span className="truncate">{item.title}</span>
              </span>
              <Badge variant="secondary" className="text-[10px] font-mono shrink-0">
                {item.date}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Activity className="h-4 w-4 text-sky-500" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          {[
            {
              title: "4 New Univ Replies (Monash/OIST/NTU/ISI)",
              sub: "Monash R1 Jan 31 • OIST Nov 15 • ISI late Dec • NTU routed",
              date: "Dec 21",
              dot: "bg-emerald-500",
            },
            {
              title: "JSA → Array (Elsevier) Transfer Confirmed",
              sub: "Complete draft at editorialmanager.com/ARRAY/",
              date: "Dec 21",
              dot: "bg-orange-500",
            },
            {
              title: "2 LORs Received (K. K. Dewan) + Scholar",
              sub: "Rice (2/3 LORs) • MS 200067811 • Zenodo indexed on Scholar",
              date: "Dec 20",
              dot: "bg-purple-500",
            },
            {
              title: "Prof. Arup Polley (IISc DESE) — Replied!",
              sub: "Sent flexibility reply at 2:26 PM • Awaiting call slot",
              date: "Dec 19",
              dot: "bg-rose-500",
            },
            {
              title: "46 PhD & Fellowship Emails Sent (45 Delivered)",
              sub: "UniMelb replied (portal only) • 0 new bounces",
              date: "Dec 19",
              dot: "bg-sky-500",
            },
          ].map((ev) => (
            <div key={ev.title} className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${ev.dot}`} />
                <div className="min-w-0">
                  <div className="font-medium truncate">{ev.title}</div>
                  <div className="text-[11px] text-muted-foreground truncate">{ev.sub}</div>
                </div>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                {ev.date}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </aside>
  );
}
