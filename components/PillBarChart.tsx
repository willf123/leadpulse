"use client";

import React, { useState } from "react";
import { DailyStat } from "@/lib/types";
import { BarChart3, ChevronDown } from "lucide-react";

interface PillBarChartProps {
  stats: DailyStat[];
}

const Y_TICKS = ["1.0", "0.9", "0.8", "0.7", "0.6", "0.5", "0.4", "0.3", "0.2", "0.1"];

export function PillBarChart({ stats }: PillBarChartProps) {
  const [range, setRange] = useState<"2026" | "Q4" | "30d">("2026");
  const [hoveredIdx, setHoveredIdx] = useState<number>(4);

  const cycleRange = () => {
    setRange((prev) => (prev === "2026" ? "Q4" : prev === "Q4" ? "30d" : "2026"));
  };

  return (
    <div className="rounded-[26px] bg-white p-6 shadow-[0_1px_2px_rgba(20,21,24,0.04)]">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2f4f0] text-[#141518]">
              <BarChart3 className="h-4 w-4" />
            </span>
            <h3 className="text-[17px] font-semibold tracking-tight text-[#141518]">
              Statistics
            </h3>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-[#5c6168]">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#141518]" />
              Email Lookups
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#e3ff66] ring-1 ring-[#c5df50]" />
              Bulk Enrichments
            </span>
          </div>
        </div>

        <button
          onClick={cycleRange}
          className="flex items-center gap-1.5 rounded-full bg-[#f2f4f0] px-3.5 py-1.5 text-xs font-semibold text-[#141518] transition hover:bg-[#e7eae3]"
        >
          {range}
          <ChevronDown className="h-3.5 w-3.5 text-[#5c6168]" />
        </button>
      </div>

      <div className="relative flex gap-4">
        {/* Y-Axis */}
        <div className="flex h-[220px] flex-col justify-between pb-6 text-[11px] font-medium text-[#8a9099]">
          {Y_TICKS.map((tick) => (
            <span key={tick} className="leading-none tabular-nums">
              {tick}
            </span>
          ))}
        </div>

        {/* Bars */}
        <div className="grid flex-1 grid-cols-8 items-end gap-2 sm:gap-4">
          {stats.map((item, idx) => {
            const totalPct = Math.round(item.operations * 100);
            const limePct = Math.round(item.enrichments * 100);
            const isHighlighted = idx === hoveredIdx && !item.isScheduledPlaceholder;

            if (item.isScheduledPlaceholder) {
              return (
                <div
                  key={item.date}
                  className="flex flex-col items-center gap-2.5"
                >
                  <div className="relative flex h-[196px] w-full items-end justify-center">
                    <div
                      className="relative flex w-8 sm:w-9 items-start justify-center rounded-full border border-dashed border-[#c7ccc3] pt-2.5"
                      style={{ height: `${totalPct}%` }}
                    >
                      <span className="h-2 w-2 rounded-full bg-[#8a9099]" />
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-[#8a9099]">
                    {item.date}
                  </span>
                </div>
              );
            }

            const darkSegmentPct = Math.max(20, totalPct - limePct);
            const limeRatioOfBar = Math.round((limePct / Math.max(1, totalPct)) * 100);

            return (
              <div
                key={item.date}
                onMouseEnter={() => setHoveredIdx(idx)}
                className="group relative flex cursor-pointer flex-col items-center gap-2.5"
              >
                <div className="relative flex h-[196px] w-full items-end justify-center">
                  {/* Capsule Bar */}
                  <div
                    className="relative flex w-8 sm:w-9 flex-col justify-end overflow-hidden rounded-full bg-[#141518] transition-transform duration-200 group-hover:scale-[1.03]"
                    style={{ height: `${totalPct}%` }}
                  >
                    {/* Top dot inside dark section */}
                    <span className="absolute top-2.5 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-white" />

                    {/* Lime bottom segment */}
                    <div
                      className="relative w-full rounded-t-full bg-[#e3ff66] transition-all duration-300"
                      style={{ height: `${Math.min(72, Math.max(28, limeRatioOfBar))}%` }}
                    >
                      <span className="absolute top-2 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#141518]" />
                    </div>
                  </div>

                  {/* Floating Callout Pills matching screenshot */}
                  {isHighlighted && (
                    <>
                      <span className="pointer-events-none absolute top-3 -right-5 z-10 rounded-full bg-[#141518] px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
                        {totalPct}%
                      </span>
                      <span className="pointer-events-none absolute bottom-10 -left-5 z-10 rounded-full bg-[#e3ff66] px-2 py-0.5 text-[10px] font-semibold text-[#141518] shadow-sm">
                        {Math.max(18, darkSegmentPct - 8)}%
                      </span>
                    </>
                  )}
                </div>

                <span
                  className={`text-[11px] font-medium transition-colors ${
                    isHighlighted ? "font-semibold text-[#141518]" : "text-[#8a9099]"
                  }`}
                >
                  {item.date}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
