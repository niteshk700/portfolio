"use client";

import React from "react";
import { Clock, Globe, Mail } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { ForeignOutreachEntry } from "@/lib/phd-vault-crypto";

function getBestTimeIST(country: string, university: string): string {
  const c = `${country} ${university}`.toLowerCase();
  if (c.includes("japan") || c.includes("korea")) return "5:30–7:30 AM IST";
  if (c.includes("australia")) return "4:30–6:30 AM IST";
  if (c.includes("singapore") || c.includes("hong kong")) return "6:30–8:30 AM IST";
  if (c.includes("uk") || c.includes("united kingdom")) return "2:30–4:30 PM IST";
  if (c.includes("switzerland") || c.includes("germany") || c.includes("sweden") || c.includes("netherlands")) {
    return "1:30–3:30 PM IST";
  }
  if (c.includes("ubc") || c.includes("british columbia")) return "10:30 PM–12:30 AM IST";
  if (c.includes("austin") || c.includes("uiuc") || c.includes("illinois")) return "8:30–10:30 PM IST";
  return "7:30–9:30 PM IST";
}

export function ForeignTab({
  entries,
  search,
}: {
  entries: ForeignOutreachEntry[];
  search: string;
}) {
  const filtered = entries.filter((f) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      f.country.toLowerCase().includes(q) ||
      f.university.toLowerCase().includes(q) ||
      f.professor.toLowerCase().includes(q) ||
      f.email.toLowerCase().includes(q) ||
      f.focus.toLowerCase().includes(q) ||
      f.status.toLowerCase().includes(q)
    );
  });

  return (
    <Card className="border-border bg-card shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border py-3.5 px-4">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-emerald-500" />
          <CardTitle className="text-sm font-semibold">
            International Faculty Outreach ({filtered.length})
          </CardTitle>
        </div>
        <Badge variant="outline" className="text-[11px] font-mono">
          <Clock className="h-3 w-3 mr-1 text-amber-500" />
          IST Best Connect Windows
        </Badge>
      </CardHeader>
      <CardContent className="p-0">
        <Table className="text-xs">
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Country</TableHead>
              <TableHead>University</TableHead>
              <TableHead>Professor</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Research Focus</TableHead>
              <TableHead>Best Time (IST)</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((f) => {
              const isReplied = /replied|applied|submitted/i.test(f.status);
              const isFollowUp = /follow-up/i.test(f.status);
              return (
                <TableRow key={f.id}>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {f.country}
                  </TableCell>
                  <TableCell className="font-medium">{f.university}</TableCell>
                  <TableCell>{f.professor}</TableCell>
                  <TableCell>
                    <a
                      href={`mailto:${f.email}`}
                      className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline font-mono text-[11px]"
                    >
                      <Mail className="h-3 w-3" />
                      {f.email}
                    </a>
                  </TableCell>
                  <TableCell className="max-w-xs text-muted-foreground">
                    {f.focus}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-mono text-[11px] text-amber-600 dark:text-amber-400">
                    {getBestTimeIST(f.country, f.university)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        isReplied ? "default" : isFollowUp ? "secondary" : "outline"
                      }
                      className="text-[11px]"
                    >
                      {f.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
