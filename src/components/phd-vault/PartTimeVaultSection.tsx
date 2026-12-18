"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Building2, FileText, GraduationCap, Layers, Search, ShieldCheck, UserPlus, Users } from "lucide-react";

export interface PartTimeThread {
  professor: string;
  institute: string;
  email: string;
  mode: string;
  status: string;
  whatMailSaid: string;
  nextAction: string;
}

export interface PartVaultData {
  lastSynced: string;
  candidate: {
    name: string;
    designation: string;
    classification: string;
    education: string;
  };
  iits23: string[][];
  nits31: string[][];
  otherInstitutions: string[][];
  contactedProfs: string[][];
  uncontactedProfs: string[][];
  nitraDocs: string[][];
  partTimeThreads?: PartTimeThread[];
}

type PtSubTab = "mails" | "rules" | "iits" | "nits" | "others" | "contacted" | "uncontacted" | "nitra";

export function PartTimeVaultSection({
  partVault,
  dark,
}: {
  partVault: PartVaultData;
  dark: boolean;
}) {
  const [subTab, setSubTab] = useState<PtSubTab>("mails");
  const [search, setSearch] = useState("");

  const filterRows = (rows: string[][]) => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => r.some((cell) => cell.toLowerCase().includes(q)));
  };

  const renderTable = (headers: string[], rows: string[][]) => {
    const filtered = filterRows(rows);
    return (
      <div className={`rounded-xl border overflow-x-auto ${dark ? "border-slate-800 bg-slate-950/60" : "border-slate-200 bg-white"}`}>
        <Table>
          <TableHeader>
            <TableRow>
              {headers.map((h) => (
                <TableHead key={h} className="whitespace-nowrap font-semibold text-xs">
                  {h}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={headers.length} className="text-center text-muted-foreground py-8 text-xs">
                  No matching records found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((row, idx) => (
                <TableRow key={idx} className="text-xs">
                  {row.map((cell, ci) => (
                    <TableCell key={ci} className={ci === 0 ? "font-medium whitespace-nowrap" : "max-w-[300px]"}>
                      {cell.startsWith("http") ? (
                        <a
                          href={cell}
                          target="_blank"
                          rel="noreferrer"
                          className="text-orange-600 dark:text-orange-400 underline break-all"
                        >
                          {cell}
                        </a>
                      ) : (
                        cell
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    );
  };

  const subTabs: { id: PtSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "mails", label: `What Mail Said (${partVault.partTimeThreads?.length ?? 0})`, icon: FileText },
    { id: "rules", label: "Contractual & MoU Rules", icon: ShieldCheck },
    { id: "iits", label: `All 23 IITs (${partVault.iits23.length})`, icon: Building2 },
    { id: "nits", label: `All 31 NITs (${partVault.nits31.length})`, icon: Building2 },
    { id: "others", label: `Other Public Inst. (${partVault.otherInstitutions.length})`, icon: GraduationCap },
    { id: "contacted", label: `FT → PT Conversion (${partVault.contactedProfs.length})`, icon: Users },
    { id: "uncontacted", label: `Uncontacted Profs (${partVault.uncontactedProfs.length})`, icon: UserPlus },
    { id: "nitra", label: "NITRA & Docs", icon: Layers },
  ];

  const q = search.trim().toLowerCase();
  const filteredThreads = (partVault.partTimeThreads ?? []).filter(
    (t) =>
      !q ||
      t.professor.toLowerCase().includes(q) ||
      t.institute.toLowerCase().includes(q) ||
      t.status.toLowerCase().includes(q) ||
      t.whatMailSaid.toLowerCase().includes(q) ||
      t.nextAction.toLowerCase().includes(q)
  );

  return (
    <Card className={`mt-6 border ${dark ? "border-slate-800 bg-slate-900/60" : "border-slate-200 bg-white"}`}>
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              Part-Time Ph.D. 2027 — Master Research Vault
              <Badge variant="outline" className="text-[10px]">
                Synced {partVault.lastSynced}
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              {partVault.candidate.designation} • {partVault.candidate.classification}
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search IITs, NITs, emails..."
              className="pl-8 h-8 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-3">
          {subTabs.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-orange-600 text-white shadow-sm"
                    : dark
                      ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {subTab === "mails" && (
          <div className="space-y-3">
            {filteredThreads.map((t, i) => (
              <div
                key={i}
                className={`rounded-xl border p-3.5 space-y-2 ${
                  dark ? "border-slate-800 bg-slate-950/60" : "border-slate-200 bg-slate-50/70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-sm">{t.professor}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {t.institute} ({t.email})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="text-[11px]">{t.mode}</Badge>
                    <Badge
                      variant={
                        t.status.toLowerCase().includes("ineligible")
                          ? "destructive"
                          : t.status.toLowerCase().includes("replied")
                            ? "default"
                            : "secondary"
                      }
                      className="text-[11px]"
                    >
                      {t.status}
                    </Badge>
                  </div>
                </div>
                <p className="text-xs leading-relaxed">
                  <strong>What Mail Said:</strong> {t.whatMailSaid}
                </p>
                <p className="text-xs text-orange-600 dark:text-orange-400">
                  <strong>Next Action:</strong> {t.nextAction}
                </p>
              </div>
            ))}
          </div>
        )}

        {subTab === "rules" && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className={`rounded-xl border p-4 space-y-2 ${dark ? "border-slate-800 bg-slate-950/60" : "border-slate-200 bg-slate-50"}`}>
              <h3 className="text-sm font-semibold">Contractual vs. Regular Staff Rules (23 IITs & 31 NITs)</h3>
              <ul className="text-xs space-y-2 list-disc pl-4">
                <li><strong>Contractual Allowed (with NOC):</strong> <strong>IIT Delhi</strong> (0 yrs post-M.Tech + NOC; Ghaziabad within 50 km NCR), <strong>NIT Delhi</strong> (explicitly allows regular OR contractual staff), <strong>MNIT Jaipur</strong> (Part-Time covers regular/contractual; Off-Campus requires sponsorship + NOC).</li>
                <li><strong>Strictly Regular / Permanent Required:</strong> <strong>MNNIT Allahabad</strong> (Sponsored Code 13), <strong>NIT Trichy</strong> (3 yrs regular/permanent + inst &ge;5 yrs), <strong>NIT Warangal</strong>, <strong>NIT Rourkela</strong>, <strong>NIT Kurukshetra</strong>, <strong>IIT Kanpur (ERP)</strong>.</li>
                <li><strong>Continuous Service (2 Yrs Typical) + NOC:</strong> IIT Bombay, IIT Madras, IIT Roorkee (2 yrs post-M.Tech), IIT Kharagpur, IIT Guwahati, NIT Surathkal, NIT Calicut, NIT Durgapur, NIT Silchar.</li>
              </ul>
            </div>
            <div className={`rounded-xl border p-4 space-y-2 ${dark ? "border-slate-800 bg-slate-950/60" : "border-slate-200 bg-slate-50"}`}>
              <h3 className="text-sm font-semibold">Does NITRA Need an MoU?</h3>
              <ul className="text-xs space-y-2 list-disc pl-4">
                <li><strong>Standard Part-Time / Sponsored Ph.D.:</strong> <strong>NO MoU required</strong> at IIT Delhi, IIT Bombay, IIT Roorkee (PTRS), IIT Kharagpur, IIT Guwahati, NIT Delhi, MNNIT Allahabad, NIT Trichy, NIT Surathkal, or MNIT Jaipur.</li>
                <li><strong>What IS Required:</strong> Official <strong>Employer NOC + Sponsorship Certificate</strong> on NITRA letterhead + AICTE approval / AKTU affiliation proof.</li>
                <li><strong>Exceptions:</strong> <strong>NIT Kurukshetra</strong> categorizes applicants with vs. without an MoU (no-MoU can still apply). Special joint-supervision tracks (IITM, IITR ISSERS, MNIT joint-guide) use institutional MoUs.</li>
              </ul>
            </div>
          </div>
        )}

        {subTab === "iits" &&
          renderTable(
            ["IIT", "PT / Ext Route", "Govt-Aided", "Self-Fin.", "Exp. Rule", "M.Tech CGPA", "Entrance / NET", "Residency", "Priority", "Classification", "Link"],
            partVault.iits23
          )}

        {subTab === "nits" &&
          renderTable(
            ["NIT", "PT / Ext Route", "Exp. Rule", "M.Tech CGPA", "NET / Exam", "Priority", "Classification", "Link"],
            partVault.nits31
          )}

        {subTab === "others" &&
          renderTable(
            ["Institution", "PT / Ext Route", "Eligibility for NITRA", "Priority", "Classification", "Link"],
            partVault.otherInstitutions
          )}

        {subTab === "contacted" &&
          renderTable(
            ["Professor", "Institution", "Prev. Mode", "Response", "Key Finding", "Conversion Recommendation"],
            partVault.contactedProfs
          )}

        {subTab === "uncontacted" &&
          renderTable(
            ["Institute", "Priority", "Professor", "Email", "Research Alignment", "Note"],
            partVault.uncontactedProfs
          )}

        {subTab === "nitra" &&
          renderTable(
            ["Document / Requirement", "Current Status", "Action Required"],
            partVault.nitraDocs
          )}
      </CardContent>
    </Card>
  );
}
