import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Private Research Vault",
  description: "Private encrypted workspace.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      "max-snippet": 0,
    },
  },
};

export default function PhdVaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
