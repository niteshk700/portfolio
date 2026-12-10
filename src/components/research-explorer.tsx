"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cpu, SlidersHorizontal, Wifi } from "lucide-react";

type MilkLayerKey = "hardware" | "software";

export function ResearchExplorer() {
  const [milkLayer, setMilkLayer] = useState<MilkLayerKey>("hardware");

  return (
    <Card className="border border-border bg-card shadow-xs">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-foreground">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>B.Tech Dissertation Architecture</span>
            </div>
            <CardTitle className="text-base text-primary sm:text-lg">
              Smart Milk Pan – IoT Hardware &amp; Software Explorer
            </CardTitle>
          </div>

          <div className="inline-flex rounded-lg border border-border bg-secondary p-1">
            {(["hardware", "software"] as MilkLayerKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setMilkLayer(key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  milkLayer === key
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-primary"
                }`}
              >
                {key === "hardware" ? "Hardware Stack" : "Software & Control"}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 sm:pt-5">
        {milkLayer === "hardware" ? (
          <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
            <div className="rounded-lg border border-border bg-secondary/40 p-3.5 sm:p-4">
              <h4 className="mb-1 text-sm font-semibold text-primary">
                Controller Evolution
              </h4>
              <p className="text-justify text-xs leading-relaxed text-foreground/85">
                Prototyped relay &amp; sensor logic on Arduino Nano (ATmega328P, 5V, 32 KB Flash), then deployed on ESP8266 NodeMCU (Tensilica Xtensa, 3.3V, 4 MB Flash, built-in Wi-Fi).
              </p>
            </div>
            <div className="rounded-lg border border-border bg-secondary/40 p-3.5 sm:p-4">
              <h4 className="mb-1 text-sm font-semibold text-primary">
                DS18B20 Temperature Probe
              </h4>
              <p className="text-justify text-xs leading-relaxed text-foreground/85">
                Waterproof digital probe using the 1-Wire protocol with ±0.5°C accuracy for direct liquid temperature sensing inside the pan.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-secondary/40 p-3.5 sm:p-4">
              <h4 className="mb-1 text-sm font-semibold text-primary">
                Relay Actuation
              </h4>
              <p className="text-justify text-xs leading-relaxed text-foreground/85">
                Electromechanical relay module switching the heating element ON/OFF automatically at the target threshold (gas &amp; electric stove compatible).
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
            <div className="rounded-lg border border-border bg-secondary/40 p-3.5 sm:p-4">
              <h4 className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-primary">
                <Cpu className="h-3.5 w-3.5 text-accent-foreground" />
                Embedded C/C++ Firmware
              </h4>
              <p className="text-justify text-xs leading-relaxed text-foreground/85">
                Developed in Arduino IDE using OneWire/DallasTemperature libraries for continuous real-time temperature sampling and threshold comparison.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-secondary/40 p-3.5 sm:p-4">
              <h4 className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-primary">
                <Wifi className="h-3.5 w-3.5 text-accent-foreground" />
                On-Chip HTTP Web Server
              </h4>
              <p className="text-justify text-xs leading-relaxed text-foreground/85">
                ESP8266 NodeMCU hosts a standalone lightweight HTTP server serving HTML status and remote threshold controls over local Wi-Fi.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-secondary/40 p-3.5 sm:p-4">
              <h4 className="mb-1 text-sm font-semibold text-primary">
                Automated Boil-Over Cutoff
              </h4>
              <p className="text-justify text-xs leading-relaxed text-foreground/85">
                Triggers relay shut-off once milk reaches the user-defined temperature limit, preventing overheating, spillage, and energy waste.
              </p>
            </div>
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge variant="outline" className="font-mono text-[11px]">
            Published in IJIRT (May 2025)
          </Badge>
          <Badge variant="secondary" className="font-mono text-[11px]">
            B.Tech Final Year Project (2024–2025)
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
