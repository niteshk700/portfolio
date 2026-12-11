"use client";

import React, { useState } from "react";
import { Mail, MessageSquare, Save, Send, X } from "lucide-react";
import type { ProfessorEntry } from "@/lib/phd-vault-crypto";
import { getEmailCountForProf } from "./vault-helpers";

interface ProfessorModalProps {
  prof: ProfessorEntry;
  track: "Full-Time Ph.D." | "Part-Time Ph.D.";
  dark: boolean;
  onClose: () => void;
  onSaveNote: (updatedSummary: string) => void;
}

export function ProfessorModal({
  prof,
  track,
  dark,
  onClose,
  onSaveNote,
}: ProfessorModalProps) {
  const [noteDraft, setNoteDraft] = useState(prof.summary);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const { sentCount, hasFollowUp, hasUserReply } = getEmailCountForProf(prof);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs print:hidden"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl rounded-2xl border p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto ${
          dark
            ? "border-zinc-800 bg-zinc-900 text-zinc-100"
            : "border-slate-200 bg-white text-slate-900"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  track === "Full-Time Ph.D."
                    ? "border-indigo-500/30 bg-indigo-500/15 text-indigo-500"
                    : "border-violet-500/30 bg-violet-500/15 text-violet-500"
                }`}
              >
                {track}
              </span>
              {prof.nirfRank > 0 && (
                <span
                  className={`text-xs font-mono ${
                    dark ? "text-zinc-400" : "text-slate-500"
                  }`}
                >
                  NIRF #{prof.nirfRank} • Score {prof.nirfScore.toFixed(2)}
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold mt-1">{prof.professor}</h2>
            <p
              className={`text-xs mt-0.5 ${
                dark ? "text-zinc-400" : "text-slate-600"
              }`}
            >
              {prof.dept} • {prof.institute}
            </p>
          </div>
          <button
            onClick={onClose}
            className={`rounded-lg p-1.5 ${
              dark
                ? "hover:bg-zinc-800 text-zinc-400"
                : "hover:bg-slate-100 text-slate-500"
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Email Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div
            className={`rounded-xl border p-3 ${
              dark
                ? "border-zinc-800 bg-zinc-950/60"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div
              className={`text-[11px] ${
                dark ? "text-zinc-400" : "text-slate-500"
              }`}
            >
              Emails Sent
            </div>
            <div className="text-lg font-bold mt-0.5 inline-flex items-center gap-1.5">
              <Send className="h-4 w-4 text-sky-500" />
              {sentCount} {sentCount === 1 ? "email" : "emails"}
            </div>
            <div
              className={`text-[11px] mt-0.5 ${
                dark ? "text-zinc-500" : "text-slate-500"
              }`}
            >
              Initial: {prof.dateSent}
              {hasFollowUp ? " • +Follow-up" : ""}
              {hasUserReply ? " • +Reply" : ""}
            </div>
          </div>

          <div
            className={`rounded-xl border p-3 ${
              dark
                ? "border-zinc-800 bg-zinc-950/60"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div
              className={`text-[11px] ${
                dark ? "text-zinc-400" : "text-slate-500"
              }`}
            >
              Reply Status
            </div>
            <div
              className={`text-sm font-bold mt-1 ${
                prof.replied
                  ? "text-emerald-500"
                  : prof.bounced
                    ? "text-rose-500"
                    : "text-amber-500"
              }`}
            >
              {prof.replied
                ? "Replied"
                : prof.bounced
                  ? "Bounced"
                  : "Awaiting Reply"}
            </div>
            <div
              className={`text-[11px] mt-0.5 truncate ${
                dark ? "text-zinc-400" : "text-slate-500"
              }`}
            >
              {prof.status}
            </div>
          </div>

          <div
            className={`rounded-xl border p-3 ${
              dark
                ? "border-zinc-800 bg-zinc-950/60"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div
              className={`text-[11px] ${
                dark ? "text-zinc-400" : "text-slate-500"
              }`}
            >
              Contact Email
            </div>
            <a
              href={`mailto:${prof.email}`}
              className="mt-1 inline-flex items-center gap-1 truncate text-xs font-mono text-sky-500 hover:underline max-w-full"
            >
              <Mail className="h-3 w-3 shrink-0" />
              <span className="truncate">{prof.email}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(prof.email);
                setCopiedEmail(true);
              }}
              className="mt-1 block text-[11px] font-medium text-emerald-500 hover:underline"
            >
              {copiedEmail ? "Copied!" : "Copy Email"}
            </button>
          </div>
        </div>

        {/* Full Reply & Thread Details */}
        <div
          className={`rounded-xl border p-4 space-y-2 ${
            dark
              ? "border-zinc-800 bg-zinc-950/70"
              : "border-slate-200 bg-slate-50/70"
          }`}
        >
          <div className="text-xs font-semibold flex items-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5 text-emerald-500" />
            Reply &amp; Thread Summary
          </div>
          <p
            className={`text-xs leading-relaxed ${
              dark ? "text-zinc-300" : "text-slate-700"
            }`}
          >
            {prof.summary}
          </p>
        </div>

        {/* Quick Local Note Update */}
        <div className="space-y-2">
          <label
            className={`block text-xs font-semibold ${
              dark ? "text-zinc-300" : "text-slate-700"
            }`}
          >
            Update Notes / Latest Reply (saved locally)
          </label>
          <textarea
            rows={3}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            className={`w-full rounded-xl border p-3 text-xs focus:border-emerald-500 focus:outline-none ${
              dark
                ? "border-zinc-800 bg-zinc-950 text-zinc-100"
                : "border-slate-300 bg-white text-slate-900"
            }`}
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                dark
                  ? "border-zinc-700 hover:bg-zinc-800"
                  : "border-slate-300 hover:bg-slate-100"
              }`}
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onSaveNote(noteDraft)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
            >
              <Save className="h-3.5 w-3.5" />
              Save Note
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
