import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nitesh.yourdev.in"),
  title:
    "Nitesh Kumar – Computer Science Researcher | Edge AI, TinyML & Embedded Machine Learning",
  description:
    "Academic and research profile of Nitesh Kumar: M.Tech Scholar in Computer Science & Engineering, UGC-NET Qualified (92.58 Percentile), and Edge AI / TinyML researcher working on ESP32 and ESP8266 model benchmarking.",
  keywords: [
    "Nitesh Kumar Computer Science Researcher",
    "Edge AI Researcher",
    "TinyML Research",
    "UGC NET Computer Science",
    "Ph.D. Computer Science",
    "Embedded AI",
    "ESP32 Machine Learning",
    "TinyML Benchmarking",
  ],
  alternates: {
    canonical: "https://nitesh.yourdev.in/",
  },
  openGraph: {
    title:
      "Nitesh Kumar – Computer Science Researcher | Edge AI & TinyML",
    description:
      "M.Tech Scholar (CSE) | UGC-NET Qualified (92.58 Percentile). Research in Edge AI, TinyML, Embedded Machine Learning, and ESP32/ESP8266 benchmarking.",
    url: "https://nitesh.yourdev.in/",
    siteName: "Nitesh Kumar – Academic & Research Profile",
    type: "profile",
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "Nitesh Kumar – Computer Science Researcher | Edge AI & TinyML",
    description:
      "M.Tech Scholar (CSE) | UGC-NET Qualified (92.58 Percentile). Research in Edge AI, TinyML, and Embedded Machine Learning.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Nitesh Kumar",
    url: "https://nitesh.yourdev.in/",
    email: "mailto:niteshkumar.gkp@gmail.com",
    jobTitle: "M.Tech Scholar (CSE) & Assistant Programmer",
    affiliation: [
      {
        "@type": "CollegeOrUniversity",
        name: "RD Engineering College, Ghaziabad (AKTU)",
      },
      {
        "@type": "EducationalOrganization",
        name: "NITRA Technical Campus, Ghaziabad",
      },
    ],
    knowsAbout: [
      "Edge Artificial Intelligence",
      "Tiny Machine Learning (TinyML)",
      "Embedded Machine Learning",
      "ESP32",
      "ESP8266",
      "Model Quantization",
      "Internet of Things",
    ],
    sameAs: [
      "https://scholar.google.com/citations?user=TnQZsqkAAAAJ",
      "https://linkedin.com/in/niteshk700",
      "https://github.com/niteshk700",
    ],
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
