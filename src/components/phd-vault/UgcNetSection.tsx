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
            <CardDescription className="text-xs">Latest Attempt</CardDescription>
            <CardTitle className="text-xl font-bold text-orange-500 flex items-center gap-2">
              <Clock className="h-5 w-5" /> JRF Cycle (Dec 14, 2026)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Appeared on Dec 14, 2026 • Awaiting Answer Key &amp; Result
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
            Own UGC-JRF fellowship bypasses institute funding limits at IITs/NITs
          </CardContent>
        </Card>
      </div>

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
