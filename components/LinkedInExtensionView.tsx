"use client";

import React, { useState } from "react";
import { SEEDED_DIRECTORY_LEADS } from "@/lib/seed-data";
import { Lead, LeadList, WorkspaceState } from "@/lib/types";
import { WorkspaceTab } from "./SidebarRail";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCw,
  Search,
  Sparkles,
} from "lucide-react";

interface LinkedInExtensionViewProps {
  workspace: WorkspaceState;
  lists: LeadList[];
  onSaveLeads: (leads: Lead[], listId: string, creditCost?: number) => Promise<void>;
  onNavigate: (tab: WorkspaceTab) => void;
}

const LINKEDIN_PROFILES = SEEDED_DIRECTORY_LEADS.slice(0, 7);

export function LinkedInExtensionView({
  workspace,
  lists,
  onSaveLeads,
  onNavigate,
}: LinkedInExtensionViewProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set(LINKEDIN_PROFILES.map((p) => p.id))
  );
  const [pagesToEnrich, setPagesToEnrich] = useState(1);
  const [targetListId, setTargetListId] = useState(lists[0]?.id || "list-linkedin");
  const [enriching, setEnriching] = useState(false);
  const [enrichedDone, setEnrichedDone] = useState(false);

  const allSelected = selectedIds.size === LINKEDIN_PROFILES.length;

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(LINKEDIN_PROFILES.map((p) => p.id)));
    }
    setEnrichedDone(false);
  };

  const toggleProfile = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setEnrichedDone(false);
  };

  const selectedProfiles = LINKEDIN_PROFILES.filter((p) => selectedIds.has(p.id));

  const handleEnrich = async () => {
    if (selectedProfiles.length === 0) return;
    setEnriching(true);
    setEnrichedDone(false);
    await new Promise((r) => setTimeout(r, 700));
    await onSaveLeads(selectedProfiles, targetListId, selectedProfiles.length);
    setEnriching(false);
    setEnrichedDone(true);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Intro Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] bg-white p-5 shadow-[0_1px_2px_rgba(20,21,24,0.04)]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3ff66] px-3 py-1 text-[11px] font-semibold text-[#141518]">
            Chrome Extension · 4.9★ across 554 reviews
          </span>
          <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#141518]">
            LinkedIn & Sales Navigator Email Finder
          </h2>
          <p className="text-xs text-[#5c6168]">
            Open any LinkedIn profile or search page, select contacts, and resolve verified business emails directly into your lists.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-[#ebeee9] px-4 py-2 text-xs font-semibold text-[#141518]">
          <span>Used credits:</span>
          <span className="rounded-full bg-[#141518] px-2.5 py-0.5 text-white tabular-nums">
            {workspace.creditsUsed.toLocaleString()} / {Math.round(workspace.creditsLimit / 1000)}K
          </span>
        </div>
      </div>

      {/* Browser Frame + Floating Extension Overlay */}
      <div className="overflow-hidden rounded-[28px] border border-[#dfe2dc] bg-white shadow-sm">
        {/* Browser Chrome Bar */}
        <div className="flex items-center justify-between border-b border-[#ebeee9] bg-[#f4f5f2] px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
            </div>
            <div className="hidden items-center gap-1 text-[#8a9099] sm:flex">
              <ChevronLeft className="h-4 w-4" />
              <ChevronRight className="h-4 w-4" />
              <RotateCw className="ml-1 h-3.5 w-3.5" />
            </div>
          </div>

          <div className="mx-3 flex max-w-md flex-1 items-center justify-center rounded-full bg-white px-4 py-1 text-xs font-medium text-[#5c6168] shadow-2xs">
            linkedin.com/search/results/people/?keywords=sales+managers
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#141518] px-3 py-1 text-[11px] font-semibold text-[#e3ff66]">
              Extension Active
            </span>
          </div>
        </div>

        {/* Split Content: LinkedIn Search Left + Extension Drawer Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Simulated LinkedIn Results */}
          <div className="border-b border-[#ebeee9] bg-[#f9faf8] p-5 lg:col-span-7 lg:border-r lg:border-b-0">
            <div className="mb-4 flex items-center justify-between rounded-2xl bg-white px-4 py-2.5 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0a66c2] text-xs font-bold text-white">
                  in
                </span>
                <div className="flex items-center gap-1.5 rounded-full bg-[#f2f4f0] px-3 py-1 text-xs font-medium text-[#141518]">
                  <Search className="h-3.5 w-3.5 text-[#5c6168]" />
                  <span>sales managers</span>
                </div>
              </div>
              <span className="text-[11px] font-medium text-[#8a9099]">
                San Francisco, CA
              </span>
            </div>

            <div className="space-y-2.5">
              {LINKEDIN_PROFILES.map((profile) => {
                const checked = selectedIds.has(profile.id);
                return (
                  <div
                    key={profile.id}
                    onClick={() => toggleProfile(profile.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 transition ${
                      checked
                        ? "border-[#141518] bg-white shadow-xs"
                        : "border-transparent bg-white/70 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {}}
                        className="h-4 w-4 rounded accent-[#141518]"
                      />
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#141518] text-xs font-bold text-[#e3ff66]">
                        {profile.firstName[0]}
                        {profile.lastName[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#141518]">
                          <span>{profile.fullName}</span>
                          <span className="text-[11px] font-normal text-[#8a9099]">
                            · {profile.connectionDegree || "2nd"}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5c6168]">
                          {profile.title} @ {profile.company}
                        </p>
                        <p className="text-[10px] text-[#8a9099]">{profile.location}</p>
                      </div>
                    </div>

                    <span className="hidden rounded-full bg-[#f2f4f0] px-2.5 py-1 font-mono text-[10px] font-medium text-[#141518] sm:inline-block">
                      {profile.email}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Extension Floating Panel */}
          <div className="flex flex-col justify-between bg-white p-5 lg:col-span-5">
            <div>
              {/* Extension Top Header */}
              <div className="flex items-center justify-between border-b border-[#ebeee9] pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141518] text-[#e3ff66]">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-sm font-semibold text-[#141518]">
                    LeadPulse Extension
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-medium text-[#5c6168]">
                  <button
                    onClick={() => onNavigate("lists")}
                    className="hover:text-[#141518]"
                  >
                    Lists
                  </button>
                  <span>·</span>
                  <button
                    onClick={() => onNavigate("pricing")}
                    className="hover:text-[#141518]"
                  >
                    FAQs
                  </button>
                </div>
              </div>

              {/* Select Bar */}
              <div className="mt-3 flex items-center justify-between">
                <button
                  onClick={toggleAll}
                  className="text-xs font-semibold text-[#141518] underline decoration-[#c7ccc3] underline-offset-4"
                >
                  {allSelected ? "Unselect all profiles" : "Select all profiles"}
                </button>
                <span className="rounded-full bg-[#e3ff66] px-2.5 py-0.5 text-[11px] font-semibold text-[#141518]">
                  {selectedProfiles.length}/{LINKEDIN_PROFILES.length} selected
                </span>
              </div>

              {/* Selected Emails Preview List */}
              <div className="mt-3 max-h-[300px] space-y-2 overflow-y-auto pr-1">
                {selectedProfiles.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-2xl bg-[#f2f4f0] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#141518]">
                        {p.fullName}
                      </p>
                      <p className="truncate text-[11px] text-[#5c6168]">{p.title}</p>
                      <p className="mt-0.5 truncate font-mono text-[11px] font-semibold text-[#141518]">
                        {p.email}
                      </p>
                    </div>
                    <span className="ml-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#141518] text-[#e3ff66]">
                      <Check className="h-3 w-3" />
                    </span>
                  </div>
                ))}

                {selectedProfiles.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-[#c7ccc3] py-8 text-center text-xs text-[#8a9099]">
                    Select one or more LinkedIn profiles on the left to resolve verified emails.
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="mt-4 space-y-3 border-t border-[#ebeee9] pt-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#5c6168]">Pages to enrich</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={pagesToEnrich}
                    onChange={(e) => setPagesToEnrich(Number(e.target.value))}
                    className="w-24 accent-[#141518]"
                  />
                  <span className="rounded-full bg-[#ebeee9] px-2 py-0.5 font-semibold text-[#141518]">
                    {pagesToEnrich} / 10
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#5c6168]">Target list</span>
                <select
                  value={targetListId}
                  onChange={(e) => setTargetListId(e.target.value)}
                  className="rounded-full border border-[#e3e6e0] bg-[#f2f4f0] px-3 py-1.5 text-xs font-semibold text-[#141518] outline-none"
                >
                  {lists.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleEnrich}
                disabled={enriching || selectedProfiles.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#141518] py-3 text-xs font-semibold text-white transition hover:bg-[#282a2f] disabled:opacity-40"
              >
                {enriching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#e3ff66]" />
                    <span>Enriching…</span>
                  </>
                ) : (
                  <span>
                    Save {selectedProfiles.length} Profiles & Resolve Emails
                  </span>
                )}
              </button>

              {enrichedDone && (
                <div className="flex items-center justify-between rounded-2xl bg-[#e3ff66] px-3.5 py-2.5 text-xs font-semibold text-[#141518]">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    {selectedProfiles.length} Profiles saved · {selectedProfiles.length} Emails found
                  </span>
                  <button
                    onClick={() => onNavigate("lists")}
                    className="inline-flex items-center gap-1 underline"
                  >
                    Open List <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
