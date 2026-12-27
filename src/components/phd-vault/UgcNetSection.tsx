"use client";

import React from "react";
import { Award, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function UgcNetSection() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Current Qualification</CardDescription>
            <CardTitle className="text-xl font-bold text-emerald-500 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" /> Assistant Professor
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            UGC-NET Computer Science • 92.58 Percentile (Category 2)
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Dec 2026 (Provisional Key)</CardDescription>
            <CardTitle className="text-xl font-bold text-orange-500 flex items-center gap-2">
              <Clock className="h-5 w-5" /> 152 / 300 (50.67%)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Paper 1: 20/50 (40/100) • Paper 2 CS: 56/100 (112/200)
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Ph.D. Fellowship Impact</CardDescription>
            <CardTitle className="text-xl font-bold text-sky-500 flex items-center gap-2">
              <Sparkles className="h-5 w-5" /> JRF = Direct Edge
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Paper 1 jump (20→38/50) adds +36 marks → 188+/300 (JRF zone)
          </CardContent>
        </Card>
      </div>

      {/* Attempt-by-Attempt Comparison */}
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="border-b border-border pb-3">
          <CardTitle className="text-base font-semibold">
            UGC-NET CS (087) Score History &amp; JRF Gap Analysis
          </CardTitle>
          <CardDescription className="text-xs">
            Dec 2026 checked against provisional answer key (Method A vs B diff: 0)
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="py-2 pr-4 font-semibold">Cycle</th>
                <th className="py-2 pr-4 font-semibold">Paper 1</th>
                <th className="py-2 pr-4 font-semibold">Paper 2 (CS)</th>
                <th className="py-2 pr-4 font-semibold">Total</th>
                <th className="py-2 font-semibold">Outcome / Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              <tr>
                <td className="py-2 pr-4 font-medium">June 2025</td>
                <td className="py-2 pr-4 font-mono">17/50 (34)</td>
                <td className="py-2 pr-4 font-mono">39/100 (78)*</td>
                <td className="py-2 pr-4 font-mono font-semibold">116 / 300</td>
                <td className="py-2"><Badge variant="outline" className="text-[10.5px]">Raw 112 • +2 drop Qs</Badge></td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium">Dec 2025</td>
                <td className="py-2 pr-4 font-mono">18/50 (36)</td>
                <td className="py-2 pr-4 font-mono">48/100 (96)</td>
                <td className="py-2 pr-4 font-mono font-semibold">132 / 300</td>
                <td className="py-2"><Badge variant="outline" className="text-[10.5px]">84.18%ile • Cat. 3 (Ph.D.)</Badge></td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium">June 2026</td>
                <td className="py-2 pr-4 font-mono text-sky-500">26/50 (52)</td>
                <td className="py-2 pr-4 font-mono text-emerald-500">58/100 (116)</td>
                <td className="py-2 pr-4 font-mono font-semibold">168 / 300</td>
                <td className="py-2"><Badge variant="default" className="text-[10.5px]">92.58%ile • Cat. 2 (AP + Ph.D.)</Badge></td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium">Dec 2026 (Prov.)</td>
                <td className="py-2 pr-4 font-mono text-rose-500">20/50 (40)</td>
                <td className="py-2 pr-4 font-mono text-emerald-500">56/100 (112)</td>
                <td className="py-2 pr-4 font-mono font-semibold">152 / 300</td>
                <td className="py-2"><Badge variant="secondary" className="text-[10.5px]">-6 P1 Qs vs Jun 26 • CS steady</Badge></td>
              </tr>
              <tr className="bg-emerald-500/5">
                <td className="py-2 pr-4 font-semibold text-emerald-600 dark:text-emerald-400">June 2027 Target</td>
                <td className="py-2 pr-4 font-mono font-semibold">38/50 (76)</td>
                <td className="py-2 pr-4 font-mono font-semibold">60/100 (120)</td>
                <td className="py-2 pr-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">196 / 300</td>
                <td className="py-2"><Badge variant="outline" className="text-[10.5px] border-emerald-500/40 text-emerald-600 dark:text-emerald-400">JRF Target (OBC-NCL)</Badge></td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 text-[11px] text-muted-foreground">
            <strong>4-Cycle Running Average:</strong> Paper 1: <strong>40.5/100</strong> (34→35→40.7→40.5) • Paper 2 CS: <strong>101.5/200</strong> (82→89→98→101.5) • Total: <strong>142.0/300</strong> (116→124→138.7→142.0).
            <br />
            <strong>Key insight:</strong> Paper 2 (CS) average just crossed <strong>100/200</strong>. Pushing Paper 1 from <strong>20/50 → 36–40/50</strong> is the highest-ROI lever for clearing <strong>JRF (Cat. 1)</strong>. KnowledgeGate Paper 1 Complete Course (₹1,799 / 180d, plan to buy Jan 3, 2027) covers all 10 units + 10,806 PYQs + 15 tests.
          </p>
        </CardContent>
      </Card>

      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="border-b border-border pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Award className="h-4 w-4 text-emerald-500" />
            UGC-NET CS → GATE CS Bridge Notes
          </CardTitle>
          <CardDescription className="text-xs">
            How your UGC-NET preparation accelerates your Ph.D. admissions &amp; GATE 2027 score
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-3 text-xs leading-relaxed">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">Strong Overlap</Badge>
            <span>General Aptitude (Paper 1), DBMS, Operating Systems, Theory of Computation, Computer Networks, Compiler Design.</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">IIT Roorkee Note (Dr. Sudip Roy)</Badge>
            <span>With UGC/CSIR JRF fellowship, Ph.D. selection is much easier after interview; otherwise GATE CS is required for IITR CSE.</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">NIT Rourkela Note (Prof. U. C. Pati)</Badge>
            <span>M.Tech + UGC-NET Assistant Professor already makes you eligible for Full-Time Institute Scholar / Executive Ph.D.</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
