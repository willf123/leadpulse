"use client";

import React from "react";
import { WorkspaceState } from "@/lib/types";
import { WorkspaceTab } from "./SidebarRail";
import { SegmentedPills } from "./SegmentedPills";
import { PillBarChart } from "./PillBarChart";
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Database,
  FileSpreadsheet,
  HelpCircle,
  MoreVertical,
  Play,
  Puzzle,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

interface OverviewDashboardProps {
  workspace: WorkspaceState;
  onNavigate: (tab: WorkspaceTab) => void;
  onOpenLanding: () => void;
}

export function OverviewDashboard({
  workspace,
  onNavigate,
  onOpenLanding,
}: OverviewDashboardProps) {
  const creditPct = Math.max(
    1,
    Math.min(100, Math.round((workspace.creditsUsed / workspace.creditsLimit) * 100))
  );
  const transferPct = Math.round(
    (workspace.dataTransferMb / workspace.dataTransferLimitMb) * 100
  );

  const filledCreditPills = Math.max(2, Math.min(8, Math.round((creditPct / 100) * 8) || 5));
  const filledAccuracyPills = 7;

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      {/* Main Left 9 Columns */}
      <div className="flex flex-col gap-4 xl:col-span-9">
        {/* Top 3 Bento Metric Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Card 1: Soft Stone Surface */}
          <div className="flex flex-col justify-between rounded-[26px] bg-[#ebeee9] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#141518]">
                  <Database className="h-4 w-4" />
                </span>
                <span className="text-[15px] font-medium text-[#141518]">
                  Used Credits
                </span>
              </div>
              <button
                onClick={() => onNavigate("pricing")}
                className="text-[#5c6168] hover:text-[#141518]"
                title="View Credit Plan"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex items-end justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[40px] leading-none font-semibold tracking-tight text-[#141518] tabular-nums">
                  {workspace.creditsUsed.toLocaleString()}
                </span>
                <span className="text-xs font-medium text-[#6c727a]">
                  / {Math.round(workspace.creditsLimit / 1000)}K
                </span>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-[#e3ff66] px-2.5 py-0.5 text-[11px] font-semibold text-[#141518]">
                {creditPct}%
                <span className="h-2.5 w-2.5 rounded-full border-2 border-[#141518]/30 border-t-[#141518]" />
              </span>
            </div>

            <SegmentedPills filled={filledCreditPills} total={8} />
          </div>

          {/* Card 2: Signature Electric Lime Surface */}
          <div className="flex flex-col justify-between rounded-[26px] bg-[#e3ff66] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#141518]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="text-[15px] font-medium text-[#141518]">
                  Verified Data
                </span>
              </div>
              <button
                onClick={() => onNavigate("bulk-csv")}
                className="text-[#141518]/70 hover:text-[#141518]"
                title="Run Bulk Verification"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex items-end justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[40px] leading-none font-semibold tracking-tight text-[#141518] tabular-nums">
                  {workspace.dataTransferMb}
                </span>
                <span className="text-xs font-medium text-[#3b4218]">
                  / {workspace.dataTransferLimitMb}.0 MB
                </span>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#141518]">
                {workspace.verificationAccuracy}%
                <span className="h-2.5 w-2.5 rounded-full border-2 border-[#141518]/25 border-t-[#141518]" />
              </span>
            </div>

            <SegmentedPills
              filled={filledAccuracyPills}
              total={8}
              borderColor="border-[#7e9129]"
            />
          </div>

          {/* Card 3: Dark Promo / Chrome Extension Launch Card */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[26px] bg-[#141518] p-5 text-white">
            {/* Subtle radial aesthetic */}
            <div className="pointer-events-none absolute -top-8 -right-8 h-40 w-40 rounded-full bg-gradient-to-br from-[#e3ff66]/30 via-emerald-400/10 to-transparent blur-2xl" />
            <div className="pointer-events-none absolute right-4 bottom-16 h-20 w-20 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm" />

            <div className="relative z-10 pr-8">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#e3ff66]">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>4.9★ on Chrome · 2M+ Pros</span>
              </div>
              <h3 className="mt-2 text-[21px] leading-[1.18] font-semibold tracking-tight text-white">
                Find Verified
                <br />
                Leads on
                <br />
                LinkedIn
              </h3>
            </div>

            <button
              onClick={() => onNavigate("extension")}
              className="relative z-10 mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-white py-2.5 text-sm font-semibold text-[#141518] transition hover:bg-[#e3ff66]"
            >
              <span>Launch Extension</span>
              <Play className="h-3.5 w-3.5 fill-current" />
            </button>
          </div>
        </div>

        {/* Bottom Statistics Chart */}
        <PillBarChart stats={workspace.dailyStats} />

        {/* Quick Preview Strip: Recent Enriched Leads */}
        <div className="rounded-[26px] bg-white p-5 shadow-[0_1px_2px_rgba(20,21,24,0.04)]">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e3ff66] text-[#141518]">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <h4 className="text-sm font-semibold text-[#141518]">
                Recently Enriched Contacts ({workspace.savedLeads.length})
              </h4>
            </div>
            <button
              onClick={() => onNavigate("lists")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#141518] hover:underline"
            >
              Open Lists <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {workspace.savedLeads.slice(0, 3).map((lead) => (
              <div
                key={lead.id}
                className="flex items-center justify-between rounded-2xl bg-[#f2f4f0] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#141518]">
                    {lead.fullName}
                  </p>
                  <p className="truncate text-[11px] text-[#5c6168]">
                    {lead.title} · {lead.company}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[11px] font-medium text-[#141518]">
                    {lead.email}
                  </p>
                </div>
                <span className="ml-2 shrink-0 rounded-full bg-[#e3ff66] px-2 py-0.5 text-[10px] font-semibold text-[#141518]">
                  {lead.confidence}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right 3 Columns Resource Sidebar matching screenshot */}
      <div className="flex flex-col gap-3.5 xl:col-span-3">
        <div className="grid grid-cols-2 gap-3.5">
          <button
            onClick={() => onNavigate("lead-finder")}
            className="flex flex-col items-center justify-center gap-2.5 rounded-[22px] bg-[#ebeee9] px-3 py-5 text-center transition hover:bg-[#e3ff66]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#141518] shadow-xs">
              <Database className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-[#141518]">
              Lead Database
            </span>
          </button>

          <button
            onClick={() => onNavigate("bulk-csv")}
            className="flex flex-col items-center justify-center gap-2.5 rounded-[22px] bg-[#ebeee9] px-3 py-5 text-center transition hover:bg-[#e3ff66]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#141518] shadow-xs">
              <FileSpreadsheet className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-[#141518]">
              Bulk CSV
            </span>
          </button>
        </div>

        {[
          {
            title: "LinkedIn Extension",
            desc: "Enrich Sales Navigator & search pages in seconds.",
            icon: <Puzzle className="h-4 w-4" />,
            onClick: () => onNavigate("extension"),
          },
          {
            title: "Developer API & MCP",
            desc: "Email Finder, Company Data & MCP server docs.",
            icon: <Code2 className="h-4 w-4" />,
            onClick: () => onNavigate("developers"),
          },
          {
            title: "Public Landing Page",
            desc: "View the full Skrapp-style marketing showcase.",
            icon: <BookOpen className="h-4 w-4" />,
            onClick: onOpenLanding,
          },
          {
            title: "Help Center & Pricing",
            desc: "50 free credits, GDPR compliance & bounce-free SLA.",
            icon: <HelpCircle className="h-4 w-4" />,
            onClick: () => onNavigate("pricing"),
          },
        ].map((card) => (
          <button
            key={card.title}
            onClick={card.onClick}
            className="group flex flex-col justify-between rounded-[22px] bg-white p-4 text-left shadow-[0_1px_2px_rgba(20,21,24,0.04)] transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2f4f0] text-[#141518] transition group-hover:bg-[#e3ff66]">
                {card.icon}
              </span>
              <ArrowUpRight className="h-4 w-4 text-[#5c6168] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#141518]" />
            </div>
            <div className="mt-4">
              <h4 className="text-sm font-semibold text-[#141518]">{card.title}</h4>
              <p className="mt-0.5 line-clamp-1 text-xs text-[#8a9099]">{card.desc}</p>
            </div>
          </button>
        ))}

        {/* Small Transfer status pill */}
        <div className="rounded-[22px] bg-[#ebeee9] px-4 py-3 text-xs text-[#5c6168]">
          <div className="flex items-center justify-between font-semibold text-[#141518]">
            <span>Real-time Verifier</span>
            <span>{transferPct}% active</span>
          </div>
          <p className="mt-1 text-[11px] text-[#6c727a]">
            Every email tested before export — no bounces, no bad data.
          </p>
        </div>
      </div>
    </div>
  );
}
