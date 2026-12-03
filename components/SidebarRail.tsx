"use client";

import React from "react";
import {
  BookOpen,
  Code2,
  Database,
  FileSpreadsheet,
  HelpCircle,
  History,
  Home,
  ListChecks,
  Puzzle,
  Radar,
  Settings,
  Sparkles,
} from "lucide-react";

export type WorkspaceTab =
  | "overview"
  | "scrape-leads"
  | "orders"
  | "configuration"
  | "lead-finder"
  | "extension"
  | "bulk-csv"
  | "lists"
  | "developers"
  | "pricing";

interface SidebarRailProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onOpenLanding: () => void;
  userInitials: string;
  userName: string;
  plan: string;
}

export function SidebarRail({
  activeTab,
  onSelectTab,
  onOpenLanding,
  userInitials,
  userName,
  plan,
}: SidebarRailProps) {
  const mainItems: { id: WorkspaceTab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <Home className="h-[18px] w-[18px]" /> },
    { id: "scrape-leads", label: "Scrape Leads", icon: <Radar className="h-[18px] w-[18px]" /> },
    { id: "orders", label: "Orders", icon: <History className="h-[18px] w-[18px]" /> },
    { id: "lead-finder", label: "Lead Finder", icon: <Database className="h-[18px] w-[18px]" /> },
    { id: "extension", label: "LinkedIn Extension", icon: <Puzzle className="h-[18px] w-[18px]" /> },
    { id: "bulk-csv", label: "Bulk CSV", icon: <FileSpreadsheet className="h-[18px] w-[18px]" /> },
    { id: "lists", label: "Saved Lists", icon: <ListChecks className="h-[18px] w-[18px]" /> },
    { id: "configuration", label: "Configuration", icon: <Settings className="h-[18px] w-[18px]" /> },
  ];

  return (
    <aside className="flex w-[66px] shrink-0 flex-col items-center justify-between rounded-[28px] bg-[#141518] py-4 text-white shadow-lg">
      <div className="flex flex-col items-center gap-5">
        {/* Brand Emblem */}
        <button
          onClick={() => onSelectTab("overview")}
          title="LeadPulse Workspace"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#141518] transition hover:scale-105"
        >
          <Sparkles className="h-5 w-5 fill-[#141518]" />
        </button>

        {/* Primary Rail Nav */}
        <nav className="flex flex-col items-center gap-2 pt-2">
          {mainItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                title={item.label}
                className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
                  isActive
                    ? "bg-[#282a2f] text-[#e3ff66] shadow-inner"
                    : "text-[#8a9099] hover:bg-[#1f2125] hover:text-white"
                }`}
              >
                {item.icon}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Utility Icons */}
      <div className="flex flex-col items-center gap-2.5">
        <button
          onClick={onOpenLanding}
          title="Public Marketing Website"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-[#8a9099] transition hover:bg-[#1f2125] hover:text-[#e3ff66]"
        >
          <BookOpen className="h-[17px] w-[17px]" />
        </button>
        <button
          onClick={() => onSelectTab("developers")}
          title="Developers & API"
          className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
            activeTab === "developers"
              ? "bg-[#282a2f] text-[#e3ff66]"
              : "text-[#8a9099] hover:bg-[#1f2125] hover:text-white"
          }`}
        >
          <Code2 className="h-[17px] w-[17px]" />
        </button>
        <button
          onClick={() => onSelectTab("pricing")}
          title="Pricing & FAQ"
          className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
            activeTab === "pricing"
              ? "bg-[#282a2f] text-[#e3ff66]"
              : "text-[#8a9099] hover:bg-[#1f2125] hover:text-white"
          }`}
        >
          <HelpCircle className="h-[17px] w-[17px]" />
        </button>

        {/* Avatar */}
        <div
          title={`${userName} (${plan} Plan)`}
          className="mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#e3ff66] to-[#9bc727] text-xs font-bold text-[#141518] ring-2 ring-[#282a2f]"
        >
          {userInitials}
        </div>
      </div>
    </aside>
  );
}
