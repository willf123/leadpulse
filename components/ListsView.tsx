"use client";

import React, { useState } from "react";
import { Lead, LeadList } from "@/lib/types";
import { exportLeadsToCsv } from "@/lib/csv";
import {
  Check,
  Copy,
  Download,
  FolderPlus,
  ListChecks,
  ShieldCheck,
  Trash2,
} from "lucide-react";

interface ListsViewProps {
  lists: LeadList[];
  savedLeads: Lead[];
  onCreateList: (name: string, description: string) => Promise<void>;
  onRemoveLead: (listId: string, leadId: string) => Promise<void>;
  onDeleteList: (listId: string) => Promise<void>;
}

export function ListsView({
  lists,
  savedLeads,
  onCreateList,
  onRemoveLead,
  onDeleteList,
}: ListsViewProps) {
  const [activeListId, setActiveListId] = useState<string>(lists[0]?.id || "");
  const [newName, setNewName] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeList = lists.find((l) => l.id === activeListId) || lists[0];
  const leadsById = new Map(savedLeads.map((l) => [l.id, l]));
  const activeLeads = (activeList?.leadIds || [])
    .map((id) => leadsById.get(id))
    .filter((l): l is Lead => Boolean(l));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await onCreateList(newName.trim(), "Outreach & enrichment list");
    setNewName("");
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: List Selector */}
      <div className="flex flex-col gap-3 lg:col-span-4">
        <div className="rounded-[26px] bg-white p-5 shadow-[0_1px_2px_rgba(20,21,24,0.04)]">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e3ff66] text-[#141518]">
              <ListChecks className="h-4 w-4" />
            </span>
            <h3 className="text-base font-semibold text-[#141518]">Your Lead Lists</h3>
          </div>

          <form onSubmit={handleCreate} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New list name..."
              className="flex-1 rounded-full border border-[#e3e6e0] bg-[#f2f4f0] px-3.5 py-2 text-xs text-[#141518] outline-none focus:border-[#141518] focus:bg-white"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-full bg-[#141518] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#282a2f]"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              Add
            </button>
          </form>

          <div className="mt-4 space-y-2">
            {lists.map((list) => {
              const isActive = list.id === activeList?.id;
              return (
                <div
                  key={list.id}
                  onClick={() => setActiveListId(list.id)}
                  className={`flex cursor-pointer items-center justify-between rounded-2xl px-4 py-3 transition ${
                    isActive
                      ? "bg-[#141518] text-white"
                      : "bg-[#f2f4f0] text-[#141518] hover:bg-[#ebeee9]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">{list.name}</p>
                    <p
                      className={`truncate text-[11px] ${
                        isActive ? "text-[#a4a9b2]" : "text-[#5c6168]"
                      }`}
                    >
                      {list.leadIds.length} enriched leads
                    </p>
                  </div>

                  {lists.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteList(list.id);
                      }}
                      title="Delete list"
                      className={`rounded-full p-1.5 transition ${
                        isActive
                          ? "text-[#8a9099] hover:bg-[#282a2f] hover:text-white"
                          : "text-[#8a9099] hover:bg-white hover:text-red-600"
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: List Contacts */}
      <div className="rounded-[26px] bg-white p-5 shadow-[0_1px_2px_rgba(20,21,24,0.04)] lg:col-span-8">
        {activeList ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebeee9] pb-4">
              <div>
                <h3 className="text-lg font-semibold text-[#141518]">
                  {activeList.name}
                </h3>
                <p className="text-xs text-[#5c6168]">{activeList.description}</p>
              </div>
              <button
                onClick={() =>
                  exportLeadsToCsv(
                    activeLeads,
                    `${activeList.name.toLowerCase().replace(/\s+/g, "-")}.csv`
                  )
                }
                disabled={activeLeads.length === 0}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#e3ff66] px-4 py-2 text-xs font-semibold text-[#141518] transition hover:bg-[#d8f84e] disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                Export {activeLeads.length} Leads
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {activeLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#f2f4f0] px-4 py-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#141518]">
                        {lead.fullName}
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#5c6168]">
                        {lead.company}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5c6168]">
                      {lead.title} · {lead.location}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#e3ff66] px-2.5 py-0.5 text-[10px] font-semibold text-[#141518]">
                      <ShieldCheck className="h-3 w-3" />
                      {lead.confidence}%
                    </span>
                    <span className="font-mono text-xs font-medium text-[#141518]">
                      {lead.email}
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(lead.email);
                        setCopiedId(lead.id);
                        setTimeout(() => setCopiedId(null), 1500);
                      }}
                      className="rounded-full bg-white p-1.5 text-[#5c6168] hover:text-[#141518]"
                      title="Copy email"
                    >
                      {copiedId === lead.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => onRemoveLead(activeList.id, lead.id)}
                      className="rounded-full bg-white p-1.5 text-[#8a9099] hover:text-red-600"
                      title="Remove from list"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {activeLeads.length === 0 && (
                <div className="rounded-2xl border border-dashed border-[#c7ccc3] py-12 text-center text-xs text-[#8a9099]">
                  This list is empty. Add leads from Lead Finder, LinkedIn Extension, or Bulk CSV.
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
