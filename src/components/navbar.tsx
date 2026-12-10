"use client";

import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GraduationCap, Mail, Menu, Monitor, Moon, Sun, X } from "lucide-react";

type ThemePref = "light" | "dark" | "system";
const STORAGE_KEY = "nitesh_academic_theme_v1";

const NAV_LINKS = [
  { href: "#about", label: "About" },
  { href: "#research", label: "Research" },
  { href: "#publications", label: "Publications" },
  { href: "#projects", label: "Projects" },
  { href: "#education", label: "Education" },
  { href: "#experience", label: "Experience" },
  { href: "#skills", label: "Skills" },
  { href: "#awards", label: "Awards" },
];

export function Navbar() {
  const [themePref, setThemePref] = useState<ThemePref>("light");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const sections = NAV_LINKS.map((l) =>
      document.querySelector(l.href)
    ).filter((el): el is Element => Boolean(el));
    if (!sections.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
    );

    sections.forEach((sec) => obs.observe(sec));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const applyTheme = (pref: ThemePref) => {
      const root = document.documentElement;
      const systemDark =
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      const shouldDark = pref === "dark" || (pref === "system" && systemDark);
      root.classList.toggle("dark", shouldDark);
    };

    try {
      const saved = localStorage.getItem(STORAGE_KEY) as ThemePref | null;
      const initial: ThemePref =
        saved === "light" || saved === "dark" || saved === "system"
          ? saved
          : "light";
      setThemePref(initial);
      applyTheme(initial);
    } catch {
      applyTheme("light");
    }

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      try {
        const current = (localStorage.getItem(STORAGE_KEY) as ThemePref | null) || "light";
        if (current === "system") applyTheme("system");
      } catch {
        // Ignore
      }
    };
    mq.addEventListener("change", onSystemChange);
    return () => mq.removeEventListener("change", onSystemChange);
  }, []);

  const selectTheme = (next: ThemePref) => {
    setThemePref(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore
    }
    const root = document.documentElement;
    const systemDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.classList.toggle(
      "dark",
      next === "dark" || (next === "system" && systemDark)
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        <a
          href="#"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-primary transition-opacity hover:opacity-85"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs">
            <GraduationCap className="h-4 w-4" />
          </span>
          <span>Nitesh Kumar</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors duration-200 hover:text-primary",
                activeId === link.href
                  ? "text-accent-foreground underline decoration-2 underline-offset-8"
                  : "text-muted-foreground"
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Light / System / Dark Switcher */}
          <div
            role="group"
            aria-label="Theme mode"
            className="inline-flex items-center rounded-lg border border-border bg-secondary/70 p-0.5"
          >
            <button
              type="button"
              onClick={() => selectTheme("light")}
              title="Light mode"
              aria-label="Light mode"
              className={cn(
                "rounded-md p-1.5 transition-all duration-200",
                themePref === "light"
                  ? "bg-background text-primary shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Sun className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => selectTheme("system")}
              title="System mode"
              aria-label="System mode"
              className={cn(
                "rounded-md p-1.5 transition-all duration-200",
                themePref === "system"
                  ? "bg-background text-primary shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => selectTheme("dark")}
              title="Dark mode"
              aria-label="Dark mode"
              className={cn(
                "rounded-md p-1.5 transition-all duration-200",
                themePref === "dark"
                  ? "bg-background text-primary shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Moon className="h-3.5 w-3.5" />
            </button>
          </div>

          <a
            href="#contact"
            className={cn(
              buttonVariants({ size: "sm" }),
              "hidden sm:inline-flex"
            )}
          >
            <Mail className="mr-2 h-4 w-4" />
            Contact
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-lg border border-border bg-background p-2 text-foreground transition-colors hover:bg-secondary lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <div
        className={cn(
          "overflow-hidden border-t border-border bg-background transition-all duration-300 lg:hidden",
          mobileOpen ? "max-h-96 opacity-100" : "max-h-0 border-t-0 opacity-0"
        )}
      >
        <nav
          aria-label="Mobile navigation"
          className="mx-auto grid max-w-7xl grid-cols-2 gap-2 px-4 py-4 sm:grid-cols-4 sm:px-6 lg:px-10"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="rounded-md border border-border bg-secondary/40 px-3 py-2 text-center text-sm font-medium text-foreground transition-colors hover:border-accent-foreground/40 hover:text-primary"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setMobileOpen(false)}
            className="col-span-2 rounded-md bg-primary px-3 py-2 text-center text-sm font-medium text-primary-foreground sm:hidden"
          >
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
}
