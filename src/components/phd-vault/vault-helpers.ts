import type { InstituteEntry, PhdVaultData, ProfessorEntry } from "@/lib/phd-vault-crypto";

export const PIPELINE_STAGES = [
  { id: 0, label: "Researching", short: "Researching" },
  { id: 1, label: "Contacted", short: "Contacted" },
  { id: 2, label: "Response Received", short: "Response Received" },
  { id: 3, label: "Active Discussion", short: "Active Discussion" },
  { id: 4, label: "Application Submitted", short: "Application Submitted" },
  { id: 5, label: "Interview / Decision", short: "Interview / Decision" },
] as const;

export function getInstituteStage(inst: InstituteEntry): number {
  const combined = `${inst.status} ${inst.response} ${inst.nextFollowUp}`.toLowerCase();
  if (
    combined.includes("interview") ||
    combined.includes("viva") ||
    combined.includes("3:00 pm") ||
    combined.includes("3 pm") ||
    combined.includes("offer")
  ) {
    return 5;
  }
  if (
    combined.includes("submitted") ||
    combined.includes("applied") ||
    combined.includes("freezed") ||
    combined.includes("pg-262702")
  ) {
    return 4;
  }
  if (
    inst.priority === "urgent" ||
    inst.priority === "active" ||
    combined.includes("meet") ||
    combined.includes("chat") ||
    combined.includes("call")
  ) {
    return 3;
  }
  if (
    inst.priority === "warm" ||
    combined.includes("replied") ||
    combined.includes("vacant") ||
    combined.includes("forwarded") ||
    combined.includes("encouraged")
  ) {
    return 2;
  }
  if (inst.priority === "contacted" || inst.dateContacted.trim() !== "") {
    return 1;
  }
  return 0;
}

export function formatLastUpdated(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  });
}

export interface SelectionProbability {
  percent: number;
  tier: "High" | "Moderate" | "Early" | "Low";
  reasons: string[];
}

export function getSelectionProbability(
  inst: InstituteEntry,
  vault: PhdVaultData
): SelectionProbability {
  const combined = `${inst.status} ${inst.response} ${inst.remarks} ${inst.nextFollowUp}`.toLowerCase();
  const repliedProfs = vault.professors.filter(
    (p) => p.nirfRank === inst.rank && p.replied
  ).length;

  if (inst.priority === "pending") {
    return {
      percent: 5,
      tier: "Low",
      reasons: ["Not contacted yet"],
    };
  }

  let score = 15; // baseline for contacted institute with M.Tech CSE + UGC-NET
  const reasons: string[] = ["M.Tech CSE + UGC-NET (92.58%ile)"];

  if (repliedProfs > 0) {
    score += Math.min(20, repliedProfs * 8);
    reasons.push(`${repliedProfs} faculty reply/replies`);
  }

  if (
    combined.includes("open ph.d") ||
    combined.includes("open phd") ||
    combined.includes("vacant") ||
    combined.includes("project jrf")
  ) {
    score += 18;
    reasons.push("Open seat / funded position confirmed");
  }

  if (
    combined.includes("interview") ||
    combined.includes("3:00 pm") ||
    combined.includes("3 pm") ||
    combined.includes("meet") ||
    combined.includes("call")
  ) {
    score += 18;
    reasons.push("Direct interaction / interview stage");
  }

  if (combined.includes("submitted") || combined.includes("freezed")) {
    score += 10;
    reasons.push("Formal application submitted");
  }

  if (combined.includes("cv does appear relevant") || combined.includes("cds")) {
    score += 12;
    reasons.push("Faculty confirmed CV relevance");
  }

  // Realistic constraints / penalties
  if (combined.includes("jrf is required") && !combined.includes("cleared")) {
    score -= 15;
    reasons.push("Requires JRF (Dec 14 exam pending)");
  }

  if (combined.includes("not eligible") && !combined.includes("full-time")) {
    score -= 10;
    reasons.push("Part-Time overlap constraint");
  }

  const clamped = Math.max(8, Math.min(82, score));
  const tier: SelectionProbability["tier"] =
    clamped >= 60 ? "High" : clamped >= 35 ? "Moderate" : "Early";

  return { percent: clamped, tier, reasons };
}

export function getEmailCountForProf(prof: ProfessorEntry): {
  sentCount: number;
  hasFollowUp: boolean;
  hasUserReply: boolean;
} {
  const text = `${prof.status} ${prof.summary}`.toLowerCase();
  const hasFollowUp = text.includes("follow-up") || text.includes("followup");
  const hasUserReply =
    text.includes("thanked") ||
    text.includes("replied dec") ||
    text.includes("replied nov");
  const sentCount = 1 + (hasFollowUp ? 1 : 0) + (hasUserReply ? 1 : 0);
  return { sentCount, hasFollowUp, hasUserReply };
}
