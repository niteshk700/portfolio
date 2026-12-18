"use client";

import React, { useState } from "react";
import { Check, Copy, Mail, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface LorItem {
  name: string;
  role: string;
  institution: string;
  email: string;
  phone?: string;
  target: string;
  text: string;
}

const LORS: LorItem[] = [
  {
    name: "Mr. K. K. Dewan",
    role: "Assistant Professor – Senior Scale, Dept. of CSE",
    institution: "NITRA Technical Campus, Ghaziabad",
    email: "kkdewan@nitratextile.org",
    phone: "+91-9312286884",
    target: "Harvard Griffin GSAS — Ph.D. in Computer Science",
    text: `LETTER OF RECOMMENDATION

To the Admissions Committee,
Harvard Kenneth C. Griffin Graduate School of Arts and Sciences
Harvard University, USA

It is my pleasure to recommend Mr. Nitesh Kumar for admission to the Ph.D. programme in Computer Science at the Harvard Kenneth C. Griffin Graduate School of Arts and Sciences, Harvard University.

I have had the opportunity to know Nitesh through his association with NITRA Technical Campus and his involvement in academic and technical activities. During this association, I have observed his keen interest in emerging technologies, innovative problem-solving approaches, and the practical application of computer science concepts. His enthusiasm for exploring new technological developments and applying his knowledge to address real-world challenges reflects his potential for advanced academic and research pursuits.

Nitesh has demonstrated an interest in innovation, technical problem-solving, and the development of technology-driven solutions. His involvement in mentoring student teams working on innovative projects has reflected his ability to encourage analytical thinking, creativity, and the practical implementation of technical ideas. His engagement with students at the Global AI Summit 2026, where the NITRA Technical Campus team secured a position among the top three teams in the project showcase, further reflects his commitment to promoting innovation and emerging technologies.

I have also observed his engagement in academic and entrepreneurial initiatives, including his contribution to a National Entrepreneurship Day seminar, where he shared insights on problem identification, customer validation, solution prototyping, and entrepreneurship. Such activities demonstrate his ability to connect technical knowledge with practical applications and broader technological challenges.

In my opinion, pursuing a doctoral degree requires intellectual curiosity, perseverance, independent thinking, analytical ability, and a sustained commitment to research. Nitesh's interest in emerging areas of computer science and his engagement in technology-oriented initiatives provide a positive foundation for undertaking advanced research. I believe that the intellectually stimulating and research-intensive environment at Harvard University would provide him with an excellent opportunity to further develop his research capabilities and contribute meaningfully to the field of Computer Science.

I am confident that Nitesh will approach the challenges of doctoral study with dedication, sincerity, and a willingness to learn. I recommend him for consideration for admission to your esteemed institution and wish him every success in his academic and research career.

Yours sincerely,
Mr. K. K. Dewan
Assistant Professor – Senior Scale
Department of Computer Science & Engineering
NITRA Technical Campus, Ghaziabad, Uttar Pradesh, India
Email: kkdewan@nitratextile.org | Mobile: +91-9312286884`,
  },
  {
    name: "Dr. Anand Prakash Srivastava",
    role: "Head of Department of CSE & AI & ML",
    institution: "NITRA Technical Campus, Ghaziabad",
    email: "apsrivastava@nitra.ac.in",
    phone: "+91 81301 77337",
    target: "Harvard Griffin GSAS & Rice University — Ph.D. in Computer Science",
    text: `LETTER OF RECOMMENDATION

To the Admissions Committee,
Harvard Kenneth C. Griffin Graduate School of Arts and Sciences
Harvard University, USA

It is my pleasure to recommend Mr. Nitesh Kumar for admission to the Ph.D. programme in Computer Science at Harvard University. I have known Nitesh through his association with NITRA Technical Campus and have observed his strong interest in emerging technologies, innovation, and practical problem-solving. He has actively contributed to technical initiatives, mentored student project teams, and encouraged research-oriented thinking among students.

His involvement in innovative projects, participation in the Global AI Summit 2026, where the NITRA team secured a position among the top three, and contributions to entrepreneurship-related academic activities demonstrate his technical interest, leadership, and ability to connect theoretical knowledge with real-world applications.

I believe Nitesh possesses the curiosity, dedication, and commitment required for doctoral research. I am confident that he will make effective use of Harvard University's research environment and contribute positively to the academic community.

I strongly recommend him for admission to your Ph.D. programme and wish him success in his academic and research journey.

Yours sincerely,
Dr. Anand Prakash Srivastava
Head of Department of CSE & AI & ML
NITRA Technical Campus, Ghaziabad, Uttar Pradesh, India
Email: apsrivastava@nitra.ac.in | Mobile: +91 81301 77337`,
  },
  {
    name: "Ms. Akansha Rajput",
    role: "Assistant Professor",
    institution: "NITRA Technical Campus, Ghaziabad",
    email: "akansharajput@nitra.ac.in",
    phone: "+91 95284 43297",
    target: "Harvard Griffin GSAS & Rice University — Ph.D. in Computer Science",
    text: `LETTER OF RECOMMENDATION

To
The Admissions Committee
Harvard Kenneth C. Griffin Graduate School of Arts and Sciences
Harvard University
Cambridge, Massachusetts, USA

Subject: Recommendation for Mr. Nitesh Kumar – Ph.D. in Computer Science

Dear Members of the Admissions Committee,
It is my pleasure to recommend Mr. Nitesh Kumar for admission to the Ph.D. programme in Computer Science at Harvard University. Through his association with NITRA Technical Campus, I have observed his strong interest in emerging technologies, innovation, and practical problem-solving. He has actively contributed to technical initiatives, mentored student project teams, and promoted research-oriented learning. His contribution to the Global AI Summit 2026, where the NITRA team secured a position among the top three, reflects his technical abilities, leadership, and collaborative approach. His involvement in innovative projects and entrepreneurship-related academic activities further demonstrates his commitment to technological advancement. I believe Nitesh possesses the intellectual curiosity, dedication, and analytical abilities required for doctoral research. I am confident that he will contribute positively to Harvard University's academic and research community.

I strongly recommend him for admission to your Ph.D. programme and wish him success in his academic journey.

Yours sincerely,
Ms. Akansha Rajput
Assistant Professor
NITRA Technical Campus, Ghaziabad, Uttar Pradesh, India
Email: akansharajput@nitra.ac.in | Mobile: +91 95284 43297`,
  },
];

export function LorsTab() {
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleCopy = (email: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  return (
    <div className="grid gap-4">
      {LORS.map((lor) => {
        const isCopied = copiedEmail === lor.email;
        return (
          <Card key={lor.email} className="border-border bg-card shadow-xs">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-border pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base">{lor.name}</CardTitle>
                  <Badge variant="secondary">{lor.target}</Badge>
                </div>
                <CardDescription>
                  {lor.role} · {lor.institution}
                </CardDescription>
                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-mono text-sky-600 dark:text-sky-400">
                    <Mail className="h-3.5 w-3.5" />
                    {lor.email}
                  </span>
                  {lor.phone && (
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Phone className="h-3.5 w-3.5" />
                      {lor.phone}
                    </span>
                  )}
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => handleCopy(lor.email, lor.text)}
                className="shrink-0"
              >
                {isCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 mr-1.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 mr-1.5" />
                    Copy LOR
                  </>
                )}
              </Button>
            </CardHeader>
            <CardContent className="pt-4">
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-card-foreground/90">
                {lor.text}
              </pre>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
