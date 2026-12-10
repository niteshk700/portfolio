"use client";

import { useState } from "react";
import { CERTIFICATIONS, SKILL_GROUPS } from "@/data/portfolio";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/reveal";
import { Award, Layers } from "lucide-react";

export function StackSection() {
  const [selectedGroup, setSelectedGroup] = useState<string>("all");

  const visibleGroups =
    selectedGroup === "all"
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.id === selectedGroup);

  return (
    <section
      id="skills"
      className="border-b border-border bg-secondary/40 py-7 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="mb-4 sm:mb-6">
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
              <Layers className="h-4 w-4" />
              <span>Research &amp; Technical Capabilities</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-primary sm:text-3xl">
              Research &amp; Technical Skills
            </h2>
          </div>

          {/* Compact Filter Pills for Mobile & Desktop */}
          <div className="mb-4 flex flex-wrap gap-1.5 sm:mb-5">
            <button
              type="button"
              onClick={() => setSelectedGroup("all")}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                selectedGroup === "all"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-primary"
              }`}
            >
              All ({SKILL_GROUPS.length})
            </button>
            {SKILL_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGroup(g.id)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  selectedGroup === g.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-primary"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
              {visibleGroups.map((group) => (
                <Card
                  key={group.id}
                  className="border border-border bg-card transition-colors hover:border-accent-foreground/40"
                >
                  <CardHeader className="p-3.5 pb-2 sm:p-4 sm:pb-2">
                    <CardTitle className="text-xs font-semibold text-primary sm:text-sm">
                      {group.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-1.5 p-3.5 pt-0 sm:p-4 sm:pt-0">
                    {group.items.map((item) => (
                      <Badge
                        key={item}
                        variant="secondary"
                        className="font-mono text-[11px] font-normal"
                      >
                        {item}
                      </Badge>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="h-fit border border-border bg-card">
              <CardHeader className="p-4 pb-2.5">
                <CardTitle className="flex items-center gap-2 text-sm text-primary sm:text-base">
                  <Award className="h-4 w-4 text-accent-foreground" />
                  <span>Verified Certifications</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 p-4 pt-0">
                {CERTIFICATIONS.map((cert) => (
                  <div
                    key={cert.title}
                    className="rounded-md border border-border bg-secondary/40 p-2.5"
                  >
                    <p className="text-xs font-medium text-primary sm:text-sm">
                      {cert.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {cert.issuer}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
