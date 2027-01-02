"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  GraduationCap,
  MapPin,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export type CalendarCategory =
  | "all"
  | "interview"
  | "deadline"
  | "mtech"
  | "nitra"
  | "personal";

interface VaultCalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  endDate?: string;
  time?: string;
  title: string;
  category: Exclude<CalendarCategory, "all">;
  location?: string;
  meetUrl?: string;
  gcalUrl?: string;
  notes: string;
}

const EVENTS: VaultCalendarEvent[] = [
  {
    id: "train-jan1",
    date: "2027-01-01",
    title: "Train 02564 (NDLS BJU SPL): NDLS → Basti",
    category: "personal",
    location: "New Delhi (NDLS) → Basti (BST)",
    gcalUrl:
      "https://www.google.com/calendar/event?eid=dGY0NnQ2cGplc2RhNGxyNDNhOW9sZTBhdXMgbml0ZXNoa3VtYXIuZ2twQG0",
    notes: "PNR 2963976944 · Coach B1, Berth 48 (3A CNF) · Fare ₹1,440.85. Carry VRM/SMS + Govt ID.",
  },
  {
    id: "kg-eict-jan3",
    date: "2027-01-03",
    title: "KnowledgeGate Paper 1 & EICT IITR Deadline",
    category: "deadline",
    gcalUrl:
      "https://www.google.com/calendar/event?eid=ZWhtdWNvZzVqazh2ZnVmdWszOWk2aGU1dDggbml0ZXNoa3VtYXIuZ2twQG0",
    notes: "Planned KnowledgeGate UGC-NET Paper 1 purchase (₹1,799) + optional EICT IIT Roorkee Winter Internship deadline.",
  },
  {
    id: "kgp-link-jan5",
    date: "2027-01-05",
    title: "Check Email: IIT KGP TribeEyeAI Link",
    category: "interview",
    gcalUrl:
      "https://www.google.com/calendar/event?eid=cjlrbHZyOW9jZzZmaHViZHV2dGs2dnBqdmsgbml0ZXNoa3VtYXIuZ2twQG0",
    notes: "Hybrid interview link expected from smisra@cse.iitkgp.ac.in / sricoffice ahead of Jan 6 interview.",
  },
  {
    id: "kgp-int-jan6",
    date: "2027-01-06",
    time: "09:00 AM IST",
    title: "IIT Kharagpur TribeEyeAI Interview",
    category: "interview",
    location: "Hybrid (Link expected Jan 5)",
    gcalUrl:
      "https://www.google.com/calendar/event?eid=MGF1MzlzZGU3bG9vZXFycmhma3MxdWw3Mjggbml0ZXNoa3VtYXIuZ2twQG0",
    notes: "Project Associate-I · PI: Prof. Sudip Misra · App No. 202618180639. Prep: TinyML diagnostics, quantization, Zenodo survey & IEEE Paper 2845.",
  },
  {
    id: "iitr-meet-jan7",
    date: "2027-01-07",
    time: "11:00 AM IST",
    title: "Dr. Jagnyashini Debadarshini (IIT Roorkee)",
    category: "interview",
    location: "Google Meet",
    meetUrl: "https://meet.google.com/fwd-ftwv-ypg",
    gcalUrl:
      "https://www.google.com/calendar/event?eid=bDlnZTk2ajQ5a2dtOWJjNmhhajBtNG1kbWMgbml0ZXNoa3VtYXIuZ2twQG0",
    notes: "Confirmed via email (reply sent Jan 1, 2027 to jagnyashini@cs.iitr.ac.in). Discuss TinyML Ph.D. / PTRS eligibility.",
  },
  {
    id: "tihan-int-jan9",
    date: "2027-01-09",
    time: "10:00 AM IST",
    title: "TiHAN IIT Hyderabad Physical Interview",
    category: "interview",
    location: "TiHAN Foundation, Kandi, Sangareddy, Telangana",
    gcalUrl:
      "https://www.google.com/calendar/event?eid=M204bjk5b2xzZ2NuY2g3c3Vla2Ztb3JxOWMgbml0ZXNoa3VtYXIuZ2twQG0",
    notes: "Rescheduled physical interview (hr@tihaniith.in, Ch Surekha). Decide: attend in person, decline politely, or request online.",
  },
  {
    id: "iic-youth-jan12",
    date: "2027-01-12",
    title: "IIC 9.0: National Youth Day",
    category: "nitra",
    location: "NITRA Technical Campus",
    notes: "Organised by IIC Cell, NITRA Technical Campus.",
  },
  {
    id: "iic-startup-jan16",
    date: "2027-01-16",
    title: "IIC 9.0: National Startup Day",
    category: "nitra",
    location: "NITRA Technical Campus",
    notes: "Organised by ICC Cell, NITRA Technical Campus.",
  },
  {
    id: "smu-predoc-jan31",
    date: "2027-01-31",
    title: "SMU SCIS Ph.D. & Google Pre-Doc Deadlines",
    category: "deadline",
    gcalUrl:
      "https://www.google.com/calendar/event?eid=Zmlna3NtOGhlMWlzOWtxNXVxOXNzdDY2aWsgbml0ZXNoa3VtYXIuZ2twQG0",
    notes: "SMU Aug 2027 intake (must select scholarship manually + June 2027 completion letter + research proposal) & Google Pre-Doc.",
  },
  {
    id: "mtech-res-feb",
    date: "2027-02-05",
    title: "M.Tech 3rd Sem Results Expected (AKTU)",
    category: "mtech",
    location: "R.D. Engineering College / AKTU",
    notes: "Hand result copy to Mr. K. K. Dewan (Registrar, NITRA) to initiate Assistant Professor promotion steps.",
  },
  {
    id: "pt-iit-mar",
    date: "2027-03-15",
    title: "Autumn 2027 Part-Time Ph.D. Portals Open",
    category: "deadline",
    notes: "Watch IIT Delhi, IIT Roorkee (PTRS), NIT Delhi, and IIIT-Delhi (Sponsored) portals (typically close mid-April).",
  },
  {
    id: "pt-dtu-may",
    date: "2027-05-15",
    title: "DTU & NSUT Part-Time Ph.D. Portals Open",
    category: "deadline",
    notes: "Monsoon/Odd semester windows usually open mid-May and close mid-June 2027. Prepare employer NOC draft.",
  },
  {
    id: "mtech-done-jun",
    date: "2027-06-15",
    title: "M.Tech 4th Sem Completion & 2-Yr NITRA Milestone",
    category: "mtech",
    location: "R.D. Engineering College / NITRA",
    notes: "Target final CGPA >= 7.5 (unlocks IIIT-Delhi cutoff). Request formal written AP offer + signed NOC on official letterhead.",
  },
  {
    id: "ielts-book-may",
    date: "2027-05-01",
    title: "Book IELTS Academic & Finalize DAAD Proposal",
    category: "deadline",
    gcalUrl:
      "https://www.google.com/calendar/event?eid=NmdhdjM5ZzZsYWxsY2l1ZzI4bG5ic3Examsgbml0ZXNoa3VtYXIuZ2twQG0",
    notes: "Book IELTS Academic (Computer) for mid–late June 2027. Finalize 3–5 page TinyML/Edge AI research proposal for DAAD Germany (Zenodo survey + IEEE Paper 2845).",
  },
  {
    id: "ielts-daad-jun",
    date: "2027-06-20",
    title: "IELTS Academic Exam (7.0–7.5+) & DAAD Portal",
    category: "deadline",
    gcalUrl:
      "https://www.google.com/calendar/event?eid=dm5pMmZyM210aDQxazZjNGxlOWUzcnViMm8gbml0ZXNoa3VtYXIuZ2twQG0",
    notes: "Target Overall 7.0–7.5+ (no band < 6.5). Check DAAD Doctoral Grant portal opening (daad.de) and email shortlisted German supervisors (TUM, KIT, TU Dresden, Ruhr Bochum, Max Planck / Fraunhofer).",
  },
  {
    id: "aps-daad-jul",
    date: "2027-07-01",
    title: "Apply APS India & Get DAAD Supervisor Letter",
    category: "deadline",
    gcalUrl:
      "https://www.google.com/calendar/event?eid=dWNobDE5OGNrOHMwbjRyODlqcTE5M29yYWsgbml0ZXNoa3VtYXIuZ2twQG0",
    notes: "Apply for APS India Certificate (mandatory for German visa) once M.Tech final transcripts/provisional degree are ready. Secure official Supervisor Confirmation Letter + 2–3 LORs.",
  },
  {
    id: "daad-submit-oct",
    date: "2027-10-15",
    title: "DAAD Doctoral Research Grant (Germany) Deadline",
    category: "deadline",
    gcalUrl:
      "https://www.google.com/calendar/event?eid=OTM4ZGtjNWlibDR1YjRqZ2UybHNkczVxc2sgbml0ZXNoa3VtYXIuZ2twQG0",
    notes: "Target submission (verify exact Oct 2027 date on daad.de; 2027 cycle closed Oct 21, 2026). €1,400/mo tax-free + insurance + travel allowance. Also track TV-L E13 salaried Ph.D. jobs.",
  },
];

const MONTHS = [
  { year: 2027, month: 0, label: "January 2027" },
  { year: 2027, month: 1, label: "February 2027" },
  { year: 2027, month: 2, label: "March 2027" },
  { year: 2027, month: 3, label: "April 2027" },
  { year: 2027, month: 4, label: "May 2027" },
  { year: 2027, month: 5, label: "June 2027" },
  { year: 2027, month: 6, label: "July 2027" },
  { year: 2027, month: 7, label: "August 2027" },
  { year: 2027, month: 8, label: "September 2027" },
  { year: 2027, month: 9, label: "October 2027" },
];

const CAT_META: Record<
  Exclude<CalendarCategory, "all">,
  { label: string; dot: string; badge: string; cell: string }
> = {
  interview: {
    label: "Interviews & Meetings",
    dot: "bg-orange-500",
    badge: "bg-orange-500/15 text-orange-600 dark:text-orange-300 border-orange-500/30",
    cell: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  },
  deadline: {
    label: "Ph.D. & Deadlines",
    dot: "bg-rose-500",
    badge: "bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30",
    cell: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
  },
  mtech: {
    label: "M.Tech Milestones",
    dot: "bg-emerald-500",
    badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
    cell: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  nitra: {
    label: "NITRA & IIC",
    dot: "bg-indigo-500",
    badge: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/30",
    cell: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
  },
  personal: {
    label: "Travel / Personal",
    dot: "bg-sky-500",
    badge: "bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/30",
    cell: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  },
};

const MTECH_SEMESTERS = [
  { sem: "Sem 1–2", period: "2025 – 2026", status: "Completed", detail: "CGPA ~7.42 / 10 (through 2nd sem)", done: true },
  { sem: "Sem 3", period: "Jul – Dec 2026", status: "Practical Done", detail: "Final practical completed Dec 28, 2026 · Results expected Feb Wk 1", done: true },
  { sem: "Sem 4", period: "Jan – Jun 2027", status: "In Progress", detail: "Dissertation / Thesis & Viva · Target final CGPA ≥ 7.5", done: false },
];

export function MtechCalendarSection({ dark }: { dark: boolean }) {
  const [monthIdx, setMonthIdx] = useState(0);
  const [category, setCategory] = useState<CalendarCategory>("all");
  const [selectedEventId, setSelectedEventId] = useState<string>("iitr-meet-jan7");

  const activeMonth = MONTHS[monthIdx];

  const filteredEvents = useMemo(
    () =>
      EVENTS.filter((e) => category === "all" || e.category === category).sort((a, b) =>
        a.date.localeCompare(b.date)
      ),
    [category]
  );

  const monthEvents = useMemo(() => {
    const prefix = `${activeMonth.year}-${String(activeMonth.month + 1).padStart(2, "0")}`;
    return filteredEvents.filter((e) => e.date.startsWith(prefix));
  }, [filteredEvents, activeMonth]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(activeMonth.year, activeMonth.month, 1).getDay();
    const daysInMonth = new Date(activeMonth.year, activeMonth.month + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateStr: string | null }> = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, dateStr: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${activeMonth.year}-${String(activeMonth.month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, dateStr });
    }
    return cells;
  }, [activeMonth]);

  const selectedEvent =
    EVENTS.find((e) => e.id === selectedEventId) ?? monthEvents[0] ?? filteredEvents[0] ?? null;

  return (
    <div className="space-y-5">
      {/* M.Tech Semester Progress Strip */}
      <div className="grid gap-3 md:grid-cols-3">
        {MTECH_SEMESTERS.map((s) => (
          <Card
            key={s.sem}
            className={`border-border bg-card shadow-xs ${
              s.done ? "border-l-4 border-l-emerald-500" : "border-l-4 border-l-orange-500"
            }`}
          >
            <CardContent className="p-4 flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  s.done
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-orange-500/15 text-orange-600 dark:text-orange-400"
                }`}
              >
                <GraduationCap className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold">{s.sem}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {s.status}
                  </Badge>
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">{s.period}</div>
                <p className="text-xs mt-1.5 leading-relaxed text-card-foreground/90">{s.detail}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setCategory("all")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition border ${
            category === "all"
              ? "bg-orange-600 text-white border-orange-600"
              : dark
                ? "bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
          }`}
        >
          All ({EVENTS.length})
        </button>
        {(Object.keys(CAT_META) as Array<Exclude<CalendarCategory, "all">>).map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition border ${
              category === cat
                ? "bg-slate-900 text-white border-slate-900 dark:bg-orange-600 dark:border-orange-600"
                : dark
                  ? "bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${CAT_META[cat].dot}`} />
            {CAT_META[cat].label}
          </button>
        ))}
      </div>

      {/* Main Calendar Grid + Selected Event Drawer */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-border bg-card shadow-xs">
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Calendar className="h-4 w-4 text-orange-500" />
                {activeMonth.label}
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                {monthEvents.length} event{monthEvents.length === 1 ? "" : "s"} in view · synced with Google Calendar
              </CardDescription>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
                disabled={monthIdx === 0}
                className="rounded-lg border border-border p-1.5 disabled:opacity-40 hover:bg-muted transition"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setMonthIdx((i) => Math.min(MONTHS.length - 1, i + 1))}
                disabled={monthIdx === MONTHS.length - 1}
                className="rounded-lg border border-border p-1.5 disabled:opacity-40 hover:bg-muted transition"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </CardHeader>

          <CardContent className="pt-0">
            <div className="grid grid-cols-7 gap-1 mb-1 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((cell, idx) => {
                if (!cell.day || !cell.dateStr) {
                  return <div key={`empty-${idx}`} className="min-h-[70px] sm:min-h-[82px] rounded-lg bg-muted/20" />;
                }
                const dayEvents = filteredEvents.filter((e) => e.date === cell.dateStr);
                const isToday = cell.dateStr === "2027-01-02";
                return (
                  <div
                    key={cell.dateStr}
                    className={`min-h-[70px] sm:min-h-[82px] rounded-lg border p-1.5 flex flex-col gap-1 transition ${
                      isToday
                        ? "border-orange-500 ring-1 ring-orange-500/40 bg-orange-500/5"
                        : "border-border/70 bg-background/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[11px] font-semibold ${
                          isToday
                            ? "rounded-full bg-orange-600 text-white px-1.5 py-0.2"
                            : "text-muted-foreground"
                        }`}
                      >
                        {cell.day}
                      </span>
                    </div>
                    <div className="space-y-0.5 overflow-hidden">
                      {dayEvents.map((ev) => (
                        <button
                          key={ev.id}
                          onClick={() => setSelectedEventId(ev.id)}
                          className={`w-full text-left truncate rounded px-1 py-0.5 text-[10px] font-medium transition hover:opacity-85 ${
                            CAT_META[ev.category].cell
                          } ${selectedEventId === ev.id ? "ring-1 ring-current" : ""}`}
                          title={ev.title}
                        >
                          {ev.title}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Right Detail Panel */}
        <div className="space-y-4">
          {selectedEvent ? (
            <Card className="border-border bg-card shadow-xs">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline" className={`text-[10px] ${CAT_META[selectedEvent.category].badge}`}>
                    {CAT_META[selectedEvent.category].label}
                  </Badge>
                  <span className="text-[11px] font-mono text-muted-foreground">{selectedEvent.date}</span>
                </div>
                <CardTitle className="text-base font-bold leading-snug pt-1">
                  {selectedEvent.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {selectedEvent.time && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                    <span>{selectedEvent.time}</span>
                  </div>
                )}
                {selectedEvent.location && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>{selectedEvent.location}</span>
                  </div>
                )}
                <p className="leading-relaxed text-card-foreground/90 rounded-lg border border-border/60 bg-muted/30 p-3">
                  {selectedEvent.notes}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {selectedEvent.meetUrl && (
                    <a
                      href={selectedEvent.meetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 transition"
                    >
                      <Video className="h-3.5 w-3.5" />
                      Join Google Meet
                    </a>
                  )}
                  {selectedEvent.gcalUrl && (
                    <a
                      href={selectedEvent.gcalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold hover:bg-muted transition"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open in Google Calendar
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : null}

          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold">Upcoming Timeline</CardTitle>
              <CardDescription className="text-[11px]">Click any item to inspect details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {filteredEvents.map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => {
                    setSelectedEventId(ev.id);
                    const m = Number(ev.date.slice(5, 7)) - 1;
                    if (m >= 0 && m < MONTHS.length) setMonthIdx(m);
                  }}
                  className={`w-full text-left rounded-lg border p-2.5 transition flex items-start gap-2.5 ${
                    selectedEventId === ev.id
                      ? "border-orange-500 bg-orange-500/10"
                      : "border-border/70 hover:bg-muted/50"
                  }`}
                >
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${CAT_META[ev.category].dot}`} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate">{ev.title}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      {ev.date}
                      {ev.time ? ` · ${ev.time}` : ""}
                    </div>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
