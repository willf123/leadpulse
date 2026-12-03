"use client";

import React from "react";

interface SegmentedPillsProps {
  total?: number;
  filled: number;
  borderColor?: string;
}

export function SegmentedPills({
  total = 8,
  filled,
  borderColor = "border-[#b8bdb4]",
}: SegmentedPillsProps) {
  const clamped = Math.max(0, Math.min(total, filled));
  return (
    <div className="grid grid-cols-8 gap-1.5 pt-3">
      {Array.from({ length: total }).map((_, idx) => {
        const isActive = idx < clamped;
        return (
          <div
            key={idx}
            className={`h-14 rounded-full transition-all duration-300 ${
              isActive
                ? "bg-[#141518]"
                : `border border-dashed ${borderColor} bg-transparent`
            }`}
          />
        );
      })}
    </div>
  );
}
