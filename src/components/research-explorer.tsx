"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cpu, Layers, SlidersHorizontal, Wifi } from "lucide-react";

type ExplorerTab = "tinyml" | "milkpan";
type BoardKey = "esp32" | "esp8266";
type PrecisionKey = "fp32" | "int8";
type MilkLayerKey = "hardware" | "software";

export function ResearchExplorer() {
  const [tab, setTab] = useState<ExplorerTab>("tinyml");
  const [board, setBoard] = useState<BoardKey>("esp32");
  const [precision, setPrecision] = useState<PrecisionKey>("int8");
  const [milkLayer, setMilkLayer] = useState<MilkLayerKey>("hardware");

  return (
    <Card className="border border-border bg-card shadow-xs">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-foreground">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Interactive Architecture Explorer</span>
            </div>
            <CardTitle className="text-lg text-primary">
              Experimental Setup &amp; System Design
            </CardTitle>
          </div>

          <div className="inline-flex rounded-lg border border-border bg-secondary p-1">
            <button
              type="button"
              onClick={() => setTab("tinyml")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                tab === "tinyml"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-primary"
              }`}
            >
              M.Tech: TinyML Benchmarking
            </button>
            <button
              type="button"
              onClick={() => setTab("milkpan")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                tab === "milkpan"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-primary"
              }`}
            >
              B.Tech: Smart Milk Pan IoT
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-5">
        {tab === "tinyml" ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Target MCU:
                </span>
                {(["esp32", "esp8266"] as BoardKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setBoard(key)}
                    className={`rounded-md border px-3 py-1 text-xs font-mono font-medium transition-all ${
                      board === key
                        ? "border-accent-foreground bg-accent text-accent-foreground"
                        : "border-border bg-secondary/40 text-foreground hover:border-accent-foreground/40"
                    }`}
                  >
                    {key.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Precision Mode:
                </span>
                {(["fp32", "int8"] as PrecisionKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPrecision(key)}
                    className={`rounded-md border px-3 py-1 text-xs font-mono font-medium transition-all ${
                      precision === key
                        ? "border-accent-foreground bg-accent text-accent-foreground"
                        : "border-border bg-secondary/40 text-foreground hover:border-accent-foreground/40"
                    }`}
                  >
                    {key === "fp32" ? "FP32 Baseline" : "INT8 Quantized"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-border bg-secondary/40 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
                  <Cpu className="h-4 w-4 text-accent-foreground" />
                  <span>
                    {board === "esp32"
                      ? "Espressif ESP32 Target Profile"
                      : "Espressif ESP8266 Target Profile"}
                  </span>
                </div>
                <p className="text-justify text-sm leading-relaxed text-foreground/85">
                  {board === "esp32"
                    ? "Dual-core Xtensa LX6 microcontroller evaluated as the higher-capacity edge baseline for TFLite Micro inference, profiling peak SRAM allocation, Flash footprint, and per-sample execution latency."
                    : "Single-core Tensilica Xtensa microcontroller evaluated under tighter SRAM and compute constraints to test TinyML deployment boundaries and memory overhead."}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge variant="outline" className="font-mono text-xs">
                    {board === "esp32" ? "ESP32" : "ESP8266"}
                  </Badge>
                  <Badge variant="outline" className="font-mono text-xs">
                    TFLite Micro
                  </Badge>
                  <Badge variant="outline" className="font-mono text-xs">
                    C++ / Python
                  </Badge>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-secondary/40 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
                  <Layers className="h-4 w-4 text-accent-foreground" />
                  <span>
                    {precision === "fp32"
                      ? "FP32 Full-Precision Baseline"
                      : "INT8 Post-Training Quantization"}
                  </span>
                </div>
                <p className="text-justify text-sm leading-relaxed text-foreground/85">
                  {precision === "fp32"
                    ? "Unquantized 32-bit floating-point reference model used to establish baseline classification accuracy, SRAM tensor arena demand, Flash binary size, and inference latency."
                    : "8-bit integer quantized model evaluated against the FP32 baseline to measure Flash/RAM compression, inference speedup, and any accuracy trade-off on embedded hardware (ongoing trials)."}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge className="font-mono text-xs">Ongoing Evaluation</Badge>
                  <Badge variant="secondary" className="font-mono text-xs">
                    RAM / Flash / Latency
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-muted-foreground">
                B.Tech Final Year Dissertation (2024–2025) • Published in IJIRT (Vol. 11, Issue 12)
              </p>
              <div className="flex items-center gap-2">
                {(["hardware", "software"] as MilkLayerKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMilkLayer(key)}
                    className={`rounded-md border px-3 py-1 text-xs font-mono font-medium transition-all ${
                      milkLayer === key
                        ? "border-accent-foreground bg-accent text-accent-foreground"
                        : "border-border bg-secondary/40 text-foreground hover:border-accent-foreground/40"
                    }`}
                  >
                    {key === "hardware" ? "Hardware Stack" : "Software & Control"}
                  </button>
                ))}
              </div>
            </div>

            {milkLayer === "hardware" ? (
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg border border-border bg-secondary/40 p-4">
                  <h4 className="mb-1 text-sm font-semibold text-primary">
                    Controller Evolution
                  </h4>
                  <p className="text-justify text-xs leading-relaxed text-foreground/85">
                    Prototyped relay &amp; sensor logic on Arduino Nano (ATmega328P, 5V, 32 KB Flash), then deployed on ESP8266 NodeMCU (Tensilica Xtensa, 3.3V, 4 MB Flash, built-in Wi-Fi).
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-secondary/40 p-4">
                  <h4 className="mb-1 text-sm font-semibold text-primary">
                    DS18B20 Temperature Probe
                  </h4>
                  <p className="text-justify text-xs leading-relaxed text-foreground/85">
                    Waterproof digital probe using the 1-Wire protocol with ±0.5°C accuracy for direct liquid temperature sensing inside the pan.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-secondary/40 p-4">
                  <h4 className="mb-1 text-sm font-semibold text-primary">
                    Relay Actuation
                  </h4>
                  <p className="text-justify text-xs leading-relaxed text-foreground/85">
                    Electromechanical relay module switching the heating element ON/OFF automatically at the target threshold (gas &amp; electric stove compatible).
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg border border-border bg-secondary/40 p-4">
                  <h4 className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-primary">
                    <Cpu className="h-3.5 w-3.5 text-accent-foreground" />
                    Embedded C/C++ Firmware
                  </h4>
                  <p className="text-justify text-xs leading-relaxed text-foreground/85">
                    Developed in Arduino IDE using OneWire/DallasTemperature libraries for continuous real-time temperature sampling and threshold comparison.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-secondary/40 p-4">
                  <h4 className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-primary">
                    <Wifi className="h-3.5 w-3.5 text-accent-foreground" />
                    On-Chip HTTP Web Server
                  </h4>
                  <p className="text-justify text-xs leading-relaxed text-foreground/85">
                    ESP8266 NodeMCU hosts a standalone lightweight HTTP server serving HTML status and remote threshold controls over local Wi-Fi.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-secondary/40 p-4">
                  <h4 className="mb-1 text-sm font-semibold text-primary">
                    Automated Boil-Over Cutoff
                  </h4>
                  <p className="text-justify text-xs leading-relaxed text-foreground/85">
                    Triggers relay shut-off once milk reaches the user-defined temperature limit, preventing overheating, spillage, and energy waste.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
