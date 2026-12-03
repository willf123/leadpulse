"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Lead, LeadList } from "@/lib/types";
import { exportLeadsToCsv } from "@/lib/csv";
import {
  Check,
  Copy,
  Download,
  Filter,
  FolderPlus,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface LeadFinderViewProps {
  lists: LeadList[];
  onSaveLeads: (leads: Lead[], listId: string) => Promise<void>;
}

export function LeadFinderView({ lists, onSaveLeads }: LeadFinderViewProps) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("all");
  const [seniority, setSeniority] = useState("all");
  const [companySize, setCompanySize] = useState("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [targetListId, setTargetListId] = useState<string>(lists[0]?.id || "list-linkedin");
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchLeads = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (industry !== "all") params.set("industry", industry);
      if (seniority !== "all") params.set("seniority", seniority);
      if (companySize !== "all") params.set("companySize", companySize);

      const res = await fetch(`/api/leads?${params.toString()}`);
      const data = await res.json();
      if (active) {
        setLeads(data.leads || []);
        setLoading(false);
      }
    };
    fetchLeads();
    return () => {
      active = false;
    };
  }, [query, industry, seniority, companySize]);

  const industries = useMemo(
    () => [
      "all",
      "Logistics & Mobility",
      "FinTech",
      "Enterprise SaaS",
      "B2B Software",
      "Cloud Infrastructure",
      "Artificial Intelligence",
      "Analytics SaaS",
      "Developer Tools",
      "MarTech",
    ],
    []
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === leads.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(leads.map((l) => l.id)));
    }
  };

  const selectedLeads = leads.filter((l) => selectedIds.has(l.id));

  const handleSaveSelected = async () => {
    if (selectedLeads.length === 0) return;
    setSaving(true);
    await onSaveLeads(selectedLeads, targetListId || lists[0]?.id || "list-linkedin");
    setSaving(false);
    const listName = lists.find((l) => l.id === targetListId)?.name || "List";
    setSavedToast(`${selectedLeads.length} verified leads saved to "${listName}"`);
    setTimeout(() => setSavedToast(null), 3500);
  };

  const handleCopy = (lead: Lead) => {
    navigator.clipboard?.writeText(lead.email);
    setCopiedId(lead.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Filter & Search Bento Header */}
      <div className="rounded-[26px] bg-white p-5 shadow-[0_1px_2px_rgba(20,21,24,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#e3ff66] px-3 py-1 text-[11px] font-semibold text-[#141518]">
              <Sparkles className="h-3 w-3" />
              200M+ Verified Decision-Makers · 40M+ Companies
            </div>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#141518]">
              B2B Lead Database
            </h2>
            <p className="text-xs text-[#5c6168]">
              Filter by role, industry, company size, or location. Every email is verified before export — no bounces, no bad data.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={targetListId}
              onChange={(e) => setTargetListId(e.target.value)}
              className="rounded-full border border-[#e3e6e0] bg-[#f2f4f0] px-4 py-2 text-xs font-semibold text-[#141518] outline-none"
            >
              {lists.map((l) => (
                <option key={l.id} value={l.id}>
                  Save to: {l.name}
                </option>
              ))}
            </select>

            <button
              onClick={handleSaveSelected}
              disabled={selectedLeads.length === 0 || saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141518] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#282a2f] disabled:opacity-40"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              {saving ? "Saving..." : `Save Selected (${selectedLeads.length})`}
            </button>

            <button
              onClick={() =>
                exportLeadsToCsv(
                  selectedLeads.length > 0 ? selectedLeads : leads,
                  "leadpulse-database-export.csv"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#e3ff66] px-4 py-2 text-xs font-semibold text-[#141518] transition hover:bg-[#d8f84e]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {savedToast && (
          <div className="mt-3 flex items-center gap-2 rounded-2xl bg-[#e3ff66] px-4 py-2.5 text-xs font-semibold text-[#141518]">
            <Check className="h-4 w-4" />
            {savedToast}
          </div>
        )}

        {/* Filter Controls */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8a9099]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, job title, company, location (e.g. Sales Manager, San Francisco)"
              className="w-full rounded-full border border-[#e3e6e0] bg-[#f2f4f0] py-2.5 pr-4 pl-10 text-xs font-medium text-[#141518] placeholder:text-[#8a9099] focus:border-[#141518] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <div className="flex items-center gap-2 rounded-full border border-[#e3e6e0] bg-[#f2f4f0] px-3.5 py-2.5">
              <Filter className="h-3.5 w-3.5 shrink-0 text-[#8a9099]" />
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full bg-transparent text-xs font-medium text-[#141518] outline-none"
              >
                {industries.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind === "all" ? "All Industries" : ind}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <select
              value={seniority}
              onChange={(e) => setSeniority(e.target.value)}
              className="w-full rounded-full border border-[#e3e6e0] bg-[#f2f4f0] px-3.5 py-2.5 text-xs font-medium text-[#141518] outline-none"
            >
              <option value="all">All Seniority</option>
              <option value="C-Suite">C-Suite</option>
              <option value="VP">VP</option>
              <option value="Director">Director</option>
              <option value="Manager">Manager</option>
              <option value="Owner">Owner</option>
              <option value="Senior">Senior</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={companySize}
              onChange={(e) => setCompanySize(e.target.value)}
              className="w-full rounded-full border border-[#e3e6e0] bg-[#f2f4f0] px-3.5 py-2.5 text-xs font-medium text-[#141518] outline-none"
            >
              <option value="all">Any Headcount</option>
              <option value="11-50">11–50</option>
              <option value="51-200">51–200</option>
              <option value="201-500">201–500</option>
              <option value="501-1000">501–1000</option>
              <option value="1000+">1000+</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="overflow-hidden rounded-[26px] bg-white shadow-[0_1px_2px_rgba(20,21,24,0.04)]">
        <div className="flex items-center justify-between border-b border-[#ebeee9] px-5 py-3.5">
          <span className="text-xs font-semibold text-[#5c6168]">
            {loading ? "Searching B2B directory..." : `${leads.length} verified contacts matched`}
          </span>
          <span className="text-[11px] font-medium text-[#8a9099]">
            Real-time SMTP & MX check enabled
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#ebeee9] bg-[#f8f9f7] text-[11px] font-semibold text-[#5c6168]">
                <th className="py-3 pr-2 pl-5">
                  <input
                    type="checkbox"
                    checked={leads.length > 0 && selectedIds.size === leads.length}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded accent-[#141518]"
                  />
                </th>
                <th className="px-3 py-3">Contact</th>
                <th className="px-3 py-3">Company & Size</th>
                <th className="px-3 py-3">Verified Email</th>
                <th className="px-3 py-3">Verification</th>
                <th className="px-3 py-3">Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2f4f0]">
              {leads.map((lead) => {
                const isSelected = selectedIds.has(lead.id);
                return (
                  <tr
                    key={lead.id}
                    className={`transition hover:bg-[#f7f9f4] ${
                      isSelected ? "bg-[#f5fce0]/50" : ""
                    }`}
                  >
                    <td className="py-3.5 pr-2 pl-5">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(lead.id)}
                        className="h-4 w-4 rounded accent-[#141518]"
                      />
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-semibold text-[#141518]">{lead.fullName}</div>
                      <div className="text-[11px] text-[#5c6168]">{lead.title}</div>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-semibold text-[#141518]">{lead.company}</div>
                      <div className="text-[11px] text-[#8a9099]">
                        {lead.industry} · {lead.companySize}
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11.5px] font-medium text-[#141518]">
                          {lead.email}
                        </span>
                        <button
                          onClick={() => handleCopy(lead)}
                          className="rounded-full p-1 text-[#8a9099] hover:bg-[#ebeee9] hover:text-[#141518]"
                          title="Copy email"
                        >
                          {copiedId === lead.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          lead.emailStatus === "verified"
                            ? "bg-[#e3ff66] text-[#141518]"
                            : lead.emailStatus === "catch_all"
                              ? "bg-[#ebeee9] text-[#141518]"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        <ShieldCheck className="h-3 w-3" />
                        {lead.emailStatus === "verified"
                          ? `Verified · ${lead.confidence}%`
                          : lead.emailStatus === "catch_all"
                            ? `Catch-All · ${lead.confidence}%`
                            : `Risky · ${lead.confidence}%`}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-[#5c6168]">{lead.location}</td>
                  </tr>
                );
              })}

              {!loading && leads.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-[#8a9099]">
                    No leads match your current filter combination. Try clearing one of the filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
