"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { INITIAL_WORKSPACE_STATE } from "@/lib/seed-data";
import { IntegrationConfig, Lead, WorkspaceState } from "@/lib/types";
import { SidebarRail, WorkspaceTab } from "./SidebarRail";
import { OverviewDashboard } from "./OverviewDashboard";
import { ScrapeJobsView } from "./ScrapeJobsView";
import { OrdersView } from "./OrdersView";
import { ConfigurationView } from "./ConfigurationView";
import { LeadFinderView } from "./LeadFinderView";
import { LinkedInExtensionView } from "./LinkedInExtensionView";
import { BulkCsvView } from "./BulkCsvView";
import { ListsView } from "./ListsView";
import { DevelopersApiView } from "./DevelopersApiView";
import { PricingFaqView } from "./PricingFaqView";
import {
  Globe,
  Plus,
  Settings,
  Sparkles,
  Target,
} from "lucide-react";

const TABS: { id: WorkspaceTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "scrape-leads", label: "Scrape Leads" },
  { id: "orders", label: "Orders" },
  { id: "configuration", label: "Configuration" },
  { id: "lead-finder", label: "Lead Finder" },
  { id: "extension", label: "LinkedIn Ext" },
  { id: "bulk-csv", label: "Bulk CSV" },
  { id: "lists", label: "Lists" },
  { id: "developers", label: "Developers & API" },
  { id: "pricing", label: "Pricing & Credits" },
];

export function WorkspaceShell() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("scrape-leads");
  const [workspace, setWorkspace] = useState<WorkspaceState>(INITIAL_WORKSPACE_STATE);

  const refreshWorkspace = useCallback(async () => {
    try {
      const r = await fetch("/api/workspace");
      const data = await r.json();
      if (data?.lists) setWorkspace(data);
    } catch {
      // ignore transient network errors
    }
  }, []);

  useEffect(() => {
    void refreshWorkspace();
  }, [refreshWorkspace]);

  const postAction = async (payload: Record<string, unknown>) => {
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data?.state) {
      setWorkspace((prev) => ({ ...data.state, integrations: prev.integrations }));
    }
  };

  const handleSaveLeads = async (leads: Lead[], listId: string, creditCost?: number) => {
    await postAction({ action: "save_leads", leads, listId, creditCost });
  };

  const handleCreateList = async (name: string, description: string) => {
    await postAction({ action: "create_list", name, description });
  };

  const handleRemoveLead = async (listId: string, leadId: string) => {
    await postAction({ action: "remove_lead_from_list", listId, leadId });
  };

  const handleDeleteList = async (listId: string) => {
    await postAction({ action: "delete_list", listId });
  };

  const handleSwitchPlan = async (plan: WorkspaceState["plan"]) => {
    await postAction({ action: "switch_plan", plan });
  };

  const handleConfigSaved = (nextConfig: IntegrationConfig) => {
    setWorkspace((prev) => ({ ...prev, config: nextConfig }));
  };

  return (
    <div className="min-h-screen bg-[#f2f4f0] p-3 sm:p-5">
      <div className="mx-auto flex max-w-[1440px] gap-4 sm:gap-5">
        {/* Left Dark Icon Rail matching screenshot */}
        <SidebarRail
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenLanding={() => {
            window.location.href = "/landing";
          }}
          userInitials={workspace.userInitials}
          userName={workspace.userName}
          plan={workspace.plan}
        />

        {/* Right Main Content Area */}
        <main className="min-w-0 flex-1">
          {/* Top Display Header matching screenshot */}
          <header className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="text-[28px] leading-[1.14] font-medium tracking-[-0.03em] text-[#141518] sm:text-[38px]">
              <span className="inline-flex flex-wrap items-center gap-2.5">
                <span>Find & Enrich</span>
                <span className="inline-flex h-8 w-10 items-center justify-center rounded-full bg-white shadow-xs sm:h-9 sm:w-11">
                  <Target className="h-4 w-4 text-[#141518]" />
                </span>
                <span>Your Leads</span>
              </span>
              <br />
              <span className="inline-flex flex-wrap items-center gap-2.5">
                <span>and</span>
                <span className="inline-flex h-8 w-11 items-center justify-center rounded-full bg-[#e3ff66] sm:h-9 sm:w-12">
                  <Sparkles className="h-4 w-4 text-[#141518]" />
                </span>
                <span>Grow Revenue</span>
              </span>
            </h1>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/landing"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#141518] shadow-2xs transition hover:bg-[#ebeee9]"
              >
                <Globe className="h-3.5 w-3.5" />
                Marketing Site
              </Link>

              <button
                onClick={() => setActiveTab("configuration")}
                title="Pipeline Configuration"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#141518] shadow-2xs transition hover:bg-[#ebeee9]"
              >
                <Settings className="h-4 w-4" />
              </button>

              <button
                onClick={() => setActiveTab("scrape-leads")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141518] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#282a2f]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Scrape Job
              </button>
            </div>
          </header>

          {/* Horizontal Pill Tabs */}
          <div className="mt-5 mb-5 flex flex-wrap items-center gap-2">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all sm:px-4 sm:py-2.5 ${
                    isActive
                      ? "bg-[#141518] text-white shadow-xs"
                      : "bg-white text-[#22252a] hover:bg-[#ebeee9]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active Workspace Module */}
          {activeTab === "overview" && (
            <OverviewDashboard
              workspace={workspace}
              onNavigate={setActiveTab}
              onOpenLanding={() => {
                window.location.href = "/landing";
              }}
            />
          )}

          {activeTab === "scrape-leads" && (
            <ScrapeJobsView
              config={workspace.config}
              integrations={workspace.integrations}
              onJobCompleted={refreshWorkspace}
              onNavigateOrders={() => setActiveTab("orders")}
              onNavigateConfig={() => setActiveTab("configuration")}
            />
          )}

          {activeTab === "orders" && (
            <OrdersView
              jobs={workspace.scrapeJobs ?? []}
              onRefreshJobs={refreshWorkspace}
              onNewJob={() => setActiveTab("scrape-leads")}
            />
          )}

          {activeTab === "configuration" && (
            <ConfigurationView
              config={workspace.config}
              integrations={workspace.integrations}
              onConfigSaved={handleConfigSaved}
            />
          )}

          {activeTab === "lead-finder" && (
            <LeadFinderView
              lists={workspace.lists}
              onSaveLeads={(leads, listId) => handleSaveLeads(leads, listId, leads.length)}
            />
          )}

          {activeTab === "extension" && (
            <LinkedInExtensionView
              workspace={workspace}
              lists={workspace.lists}
              onSaveLeads={handleSaveLeads}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === "bulk-csv" && (
            <BulkCsvView
              lists={workspace.lists}
              onWorkspaceSynced={setWorkspace}
            />
          )}

          {activeTab === "lists" && (
            <ListsView
              lists={workspace.lists}
              savedLeads={workspace.savedLeads}
              onCreateList={handleCreateList}
              onRemoveLead={handleRemoveLead}
              onDeleteList={handleDeleteList}
            />
          )}

          {activeTab === "developers" && <DevelopersApiView />}

          {activeTab === "pricing" && (
            <PricingFaqView
              workspace={workspace}
              onSwitchPlan={handleSwitchPlan}
            />
          )}
          <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 px-1 pb-2 text-[11px] text-[#8a9099]">
            <span>
              LeadPulse is a portfolio project by{" "}
              <span className="font-semibold text-[#5c6168]">William Fiore</span>. Leads shown
              are sample data.
            </span>
            <a
              href="https://github.com/willf123"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#5c6168] hover:text-[#141518]"
            >
              github.com/willf123
            </a>
          </footer>
        </main>
      </div>
    </div>
  );
}
