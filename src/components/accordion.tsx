"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface AccordionCardProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  rightMeta?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function AccordionCard({
  title,
  subtitle,
  badge,
  rightMeta,
  defaultOpen = false,
  children,
  className,
}: AccordionCardProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card transition-colors hover:border-accent-foreground/40",
        className
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-3 p-4 text-left sm:p-5"
      >
        <div className="min-w-0 flex-1 space-y-1">
          {(badge || rightMeta) && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              {badge}
              {rightMeta}
            </div>
          )}
          <div className="text-sm font-semibold leading-snug text-primary sm:text-base">
            {title}
          </div>
          {subtitle && (
            <div className="text-xs font-medium text-accent-foreground sm:text-sm">
              {subtitle}
            </div>
          )}
        </div>
        <ChevronDown
          className={cn(
            "mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180 text-primary"
          )}
        />
      </button>

      <div
        className={cn(
          "grid transition-all duration-300 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="border-t border-border/70 px-4 pb-4 pt-3 text-justify text-xs leading-relaxed text-foreground/85 sm:px-5 sm:pb-5 sm:text-sm">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
