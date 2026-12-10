"use client";

import { CERTIFICATIONS, SKILL_GROUPS } from "@/data/portfolio";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/reveal";
import { Award, Layers } from "lucide-react";

export function StackSection() {
  return (
    <section
      id="skills"
      className="border-b border-border bg-secondary/40 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="mb-6">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
              <Layers className="h-4 w-4" />
              <span>Research &amp; Technical Capabilities</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
              Research &amp; Technical Skills
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
              {SKILL_GROUPS.map((group) => (
                <Card
                  key={group.id}
                  className="border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-foreground/40 hover:shadow-sm"
                >
                  <CardHeader className="pb-2.5">
                    <CardTitle className="text-sm font-semibold text-primary">
                      {group.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-1.5 pt-0">
                    {group.items.map((item) => (
                      <Badge
                        key={item}
                        variant="secondary"
                        className="font-mono text-xs font-normal"
                      >
                        {item}
                      </Badge>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="h-fit border border-border bg-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base text-primary">
                  <Award className="h-4 w-4 text-accent-foreground" />
                  <span>Verified Certifications</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                {CERTIFICATIONS.map((cert) => (
                  <div
                    key={cert.title}
                    className="rounded-md border border-border bg-secondary/40 p-3 transition-colors hover:border-accent-foreground/40"
                  >
                    <p className="text-sm font-medium text-primary">
                      {cert.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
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
