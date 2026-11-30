"use client";

import { CERTIFICATIONS, SKILL_GROUPS } from "@/data/portfolio";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Award, Code2, Cpu, Database, Layers } from "lucide-react";

const GROUP_ICONS: Record<string, React.ReactNode> = {
  embedded: <Cpu className="h-4 w-4 text-primary" />,
  web: <Code2 className="h-4 w-4 text-primary" />,
  devops: <Database className="h-4 w-4 text-primary" />,
};

export function StackSection() {
  return (
    <section id="stack" className="py-16 sm:py-20">
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
          <Layers className="h-4 w-4" />
          <span>Capabilities</span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Technical Stack &amp; Certifications
        </h2>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="mb-4 flex h-auto flex-wrap justify-start gap-1 bg-secondary p-1 text-secondary-foreground">
              <TabsTrigger value="all">All Domains</TabsTrigger>
              {SKILL_GROUPS.map((group) => (
                <TabsTrigger key={group.id} value={group.id}>
                  {group.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="all" className="mt-0 space-y-4">
              {SKILL_GROUPS.map((group) => (
                <Card key={group.id} className="border border-border bg-card">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base text-foreground">
                      {GROUP_ICONS[group.id]}
                      <span>{group.label}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2 pt-0">
                    {group.items.map((item) => (
                      <Badge
                        key={item}
                        variant="secondary"
                        className="font-mono text-xs font-medium"
                      >
                        {item}
                      </Badge>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            {SKILL_GROUPS.map((group) => (
              <TabsContent key={group.id} value={group.id} className="mt-0">
                <Card className="border border-border bg-card">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base text-foreground">
                      {GROUP_ICONS[group.id]}
                      <span>{group.label}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2 pt-0">
                    {group.items.map((item) => (
                      <Badge
                        key={item}
                        variant="secondary"
                        className="font-mono text-xs font-medium"
                      >
                        {item}
                      </Badge>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        </div>

        <div>
          <Card className="h-full border border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base text-foreground">
                <Award className="h-4 w-4 text-primary" />
                <span>Certifications</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {CERTIFICATIONS.map((cert) => (
                <div
                  key={cert.title}
                  className="rounded-md border border-border bg-secondary/40 p-3.5"
                >
                  <p className="text-sm font-semibold leading-snug text-foreground">
                    {cert.title}
                  </p>
                  <p className="mt-1 font-mono text-xs text-primary">
                    {cert.issuer}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
