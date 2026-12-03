"use client";

import React, { useEffect, useState } from "react";
import { IntegrationConfig, IntegrationStatus, ScrapeJob } from "@/lib/types";
import { exportScrapedLeadsToCsv } from "@/lib/csv";
import {
  CheckCircle2,
  Cpu,
  Database,
  Download,
  FileSpreadsheet,
  Globe,
  Loader2,
  Play,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";

interface ScrapeJobsViewProps {
  config?: IntegrationConfig;
  integrations?: IntegrationStatus;
  onJobCompleted: () => void;
  onNavigateOrders: () => void;
  onNavigateConfig: () => void;
}

const DEFAULT_STAGES = [
  {
    step: 1 as const,
    title: "1. Apify Search Extraction",
    subtitle: "Finding matching contacts with code_crafter/leads-finder",
    icon: Database,
  },
  {
    step: 2 as const,
    title: "2. Anymailfinder Enrichment",
    subtitle: "Finding emails the search didn't return",
    icon: Globe,
  },
  {
    step: 3 as const,
    title: "3. AI Personalization Generation",
    subtitle: "Writing an opening line for each lead with Claude",
    icon: Cpu,
  },
  {
    step: 4 as const,
    title: "4. Completion & Output",
    subtitle: "Compiling final CSV and Instantly export",
    icon: FileSpreadsheet,
  },
];

const PRESETS = [
  {
    name: "HVAC companies in the United States",
    jobTitles: "Owner, President, General Manager",
    locations: "united states",
    companyKeywords: "HVAC, heating and cooling",
  },
  {
    name: "California Sales Managers",
    jobTitles: "Sales Manager, Regional Sales Manager",
    locations: "california",
    companyKeywords: "",
  },
  {
    name: "US RevOps & VP Sales Leaders",
    jobTitles: "VP Sales, VP Revenue Operations, Head of RevOps",
    locations: "united states",
    companyKeywords: "SaaS",
  },
];

const darkInput =
  "w-full rounded-full border border-[#2c2f36] bg-[#1b1d22] px-4 py-3 text-xs font-medium text-white placeholder:text-[#6f747e] focus:border-[#e3ff66] focus:outline-none";

export function ScrapeJobsView({
  config,
  integrations,
  onJobCompleted,
  onNavigateOrders,
  onNavigateConfig,
}: ScrapeJobsViewProps) {
  const [jobName, setJobName] = useState(PRESETS[0].name);
  const [jobTitles, setJobTitles] = useState(PRESETS[0].jobTitles);
  const [locations, setLocations] = useState(PRESETS[0].locations);
  const [companyKeywords, setCompanyKeywords] = useState(PRESETS[0].companyKeywords);
  const [requireVerifiedEmail, setRequireVerifiedEmail] = useState(true);
  const [maxLeads, setMaxLeads] = useState(50);
  const [personaPrompt, setPersonaPrompt] = useState("Default Icebreaker");
  const [activeJob, setActiveJob] = useState<ScrapeJob | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pushingInstantly, setPushingInstantly] = useState(false);

  const liveSearch = Boolean(integrations?.apify);

  // Poll live progress while job is running
  useEffect(() => {
    if (!activeJob || activeJob.status === "completed" || activeJob.status === "failed") {
      return;
    }
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/scrape-jobs?id=${encodeURIComponent(activeJob.id)}`);
        const data = await res.json();
        if (data?.job) {
          setActiveJob(data.job);
          if (data.job.status === "completed" || data.job.status === "failed") {
            onJobCompleted();
          }
        }
      } catch {
        // ignore transient poll error
      }
    }, 350);
    return () => clearInterval(timer);
  }, [activeJob, onJobCompleted]);

  const handleRunWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!jobName.trim() || !jobTitles.trim()) {
      setError("Please enter a job name and at least one job title.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/scrape-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobName,
          jobTitles,
          locations,
          companyKeywords,
          requireVerifiedEmail,
          maxLeads,
          personaPrompt,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to launch workflow");
      } else if (data?.job) {
        setActiveJob(data.job);
      }
    } catch {
      setError("Failed to start scrape workflow");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePushInstantly = async () => {
    if (!activeJob) return;
    setPushingInstantly(true);
    setError(null);
    try {
      const res = await fetch("/api/scrape-jobs/instantly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: activeJob.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Instantly export failed");
      } else if (data?.job) {
        setActiveJob(data.job);
        onJobCompleted();
      }
    } finally {
      setPushingInstantly(false);
    }
  };

  const promptOptions = config?.personaTemplates?.length
    ? config.personaTemplates
    : [
        { id: "Default Icebreaker", name: "Default Icebreaker" },
        { id: "Pain-Point Audit", name: "Pain-Point Audit" },
        { id: "Executive ROI Pitch", name: "Executive ROI Pitch" },
      ];

  return (
    <div className="flex flex-col gap-4">
      {/* Header Row matching "New Scrape Job" */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] bg-white px-6 py-4 shadow-[0_1px_2px_rgba(20,21,24,0.04)]">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#141518]">
            New Scrape Job
          </h2>
          <p className="text-xs text-[#5c6168]">
            Extract leads, verify emails, and personalize outreach in one click.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onNavigateConfig}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#f2f4f0] px-3.5 py-1.5 text-xs font-semibold text-[#141518] transition hover:bg-[#e3ff66]"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                liveSearch ? "bg-emerald-500" : "bg-[#141518]"
              }`}
            />
            {liveSearch ? "Live search (Apify connected)" : "Demo mode: sample data · Configure Keys"}
          </button>

          <button
            onClick={onNavigateOrders}
            className="rounded-full bg-[#141518] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#282a2f]"
          >
            View Orders
          </button>
        </div>
      </div>

      {/* Main 2-Column Pipeline Workspace (Form Left + Live Progress Right) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: New Scrape Job Form Card */}
        <form
          onSubmit={handleRunWorkflow}
          className="flex flex-col justify-between rounded-[26px] bg-[#141518] p-6 text-white shadow-sm lg:col-span-6"
        >
          <div className="space-y-4">
            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-medium text-[#8a9099]">Presets:</span>
              {PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setJobName(preset.name);
                    setJobTitles(preset.jobTitles);
                    setLocations(preset.locations);
                    setCompanyKeywords(preset.companyKeywords);
                  }}
                  className="rounded-full bg-[#24262b] px-2.5 py-1 text-[10.5px] font-medium text-[#d6d9df] transition hover:bg-[#e3ff66] hover:text-[#141518]"
                >
                  {preset.name}
                </button>
              ))}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c5c9d0]">
                Job Name
              </label>
              <input
                type="text"
                value={jobName}
                onChange={(e) => setJobName(e.target.value)}
                placeholder="HVAC companies in the United States"
                className="w-full rounded-full border border-[#2c2f36] bg-[#1b1d22] px-4 py-3 text-xs font-medium text-white placeholder:text-[#6f747e] focus:border-[#e3ff66] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c5c9d0]">
                Job Titles <span className="text-[#6f747e]">(comma separated)</span>
              </label>
              <input
                type="text"
                value={jobTitles}
                onChange={(e) => setJobTitles(e.target.value)}
                placeholder="Owner, VP Sales, Head of Marketing"
                className={darkInput}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5c9d0]">
                  Locations
                </label>
                <input
                  type="text"
                  value={locations}
                  onChange={(e) => setLocations(e.target.value)}
                  placeholder="united states, texas"
                  className={darkInput}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5c9d0]">
                  Company Keywords
                </label>
                <input
                  type="text"
                  value={companyKeywords}
                  onChange={(e) => setCompanyKeywords(e.target.value)}
                  placeholder="HVAC, SaaS"
                  className={darkInput}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#c5c9d0]">
              <input
                type="checkbox"
                checked={requireVerifiedEmail}
                onChange={(e) => setRequireVerifiedEmail(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#e3ff66]"
              />
              Only return contacts with a validated email
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5c9d0]">
                  Max Leads
                </label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  title="Apify charges per lead returned"
                  value={maxLeads}
                  onChange={(e) => setMaxLeads(Number(e.target.value))}
                  className="w-full rounded-full border border-[#2c2f36] bg-[#1b1d22] px-4 py-3 text-xs font-medium text-white focus:border-[#e3ff66] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5c9d0]">
                  Persona Prompt
                </label>
                <select
                  value={personaPrompt}
                  onChange={(e) => setPersonaPrompt(e.target.value)}
                  className="w-full rounded-full border border-[#2c2f36] bg-[#1b1d22] px-4 py-3 text-xs font-medium text-white focus:border-[#e3ff66] focus:outline-none"
                >
                  {promptOptions.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <div className="rounded-2xl bg-red-500/15 px-4 py-2.5 text-xs font-medium text-red-300">
                {error}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || activeJob?.status === "running"}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#e3ff66] py-3.5 text-xs font-bold text-[#141518] transition hover:bg-[#d8f84e] disabled:opacity-50"
          >
            {activeJob?.status === "running" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Workflow Running…</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Run Workflow</span>
              </>
            )}
          </button>
        </form>

        {/* Right: Live Progress 4-Stage Pipeline */}
        <div className="rounded-[26px] bg-white p-6 shadow-[0_1px_2px_rgba(20,21,24,0.04)] lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#141518]">Live Progress</h3>
            {activeJob ? (
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                  activeJob.status === "completed"
                    ? "bg-[#e3ff66] text-[#141518]"
                    : activeJob.status === "failed"
                      ? "bg-red-100 text-red-700"
                      : "bg-[#141518] text-[#e3ff66]"
                }`}
              >
                {activeJob.status === "completed"
                  ? "Completed"
                  : activeJob.status === "failed"
                    ? "Failed"
                    : "Pipeline Active"}
              </span>
            ) : (
              <span className="rounded-full bg-[#f2f4f0] px-3 py-1 text-[11px] font-medium text-[#8a9099]">
                Idle · Ready to run
              </span>
            )}
          </div>

          <div className="mt-5 space-y-4">
            {DEFAULT_STAGES.map((template, idx) => {
              const liveStage = activeJob?.stages[idx];
              const status = liveStage?.status ?? "pending";
              const Icon = template.icon;

              return (
                <div key={template.step} className="relative flex items-start gap-3.5">
                  {/* Connector Line */}
                  {idx < DEFAULT_STAGES.length - 1 && (
                    <div
                      className={`absolute top-10 left-5 h-6 w-px ${
                        status === "completed" ? "bg-[#141518]" : "bg-[#dfe2dc]"
                      }`}
                    />
                  )}

                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition ${
                      status === "completed"
                        ? "bg-[#e3ff66] text-[#141518]"
                        : status === "running"
                          ? "bg-[#141518] text-[#e3ff66]"
                          : status === "failed"
                            ? "bg-red-100 text-red-600"
                            : "bg-[#f2f4f0] text-[#8a9099]"
                    }`}
                  >
                    {status === "running" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : status === "completed" ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : status === "failed" ? (
                      <XCircle className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 rounded-2xl bg-[#f7f8f5] px-4 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          status === "pending" ? "text-[#5c6168]" : "text-[#141518]"
                        }`}
                      >
                        {template.title}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-[#8a9099]">
                        {status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#5c6168]">
                      {liveStage?.detail || template.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Output Table once completed */}
      {activeJob && activeJob.status === "completed" && activeJob.leads.length > 0 && (
        <div className="min-w-0 overflow-hidden rounded-[26px] bg-white shadow-[0_1px_2px_rgba(20,21,24,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebeee9] px-5 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3ff66] px-3 py-1 text-xs font-semibold text-[#141518]">
                <Sparkles className="h-3.5 w-3.5" />
                {activeJob.leads.length} Enriched & Personalized Leads
              </span>
              <span className="text-xs font-medium text-[#5c6168]">
                {activeJob.verifiedCount} verified emails · Saved to your Lists & Orders
              </span>
              {activeJob.mode === "demo" && (
                <span className="rounded-full bg-[#141518] px-3 py-1 text-[11px] font-semibold text-[#e3ff66]">
                  Demo data: sample people, not a real search
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handlePushInstantly}
                disabled={pushingInstantly || activeJob.instantlyExported || activeJob.mode === "demo"}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f2f4f0] px-4 py-2 text-xs font-semibold text-[#141518] transition hover:bg-[#e3ff66] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {activeJob.instantlyExported ? "Exported to Instantly" : "Push to Instantly"}
              </button>

              <button
                onClick={() =>
                  exportScrapedLeadsToCsv(
                    activeJob.leads,
                    `${activeJob.jobName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141518] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#282a2f]"
              >
                <Download className="h-3.5 w-3.5" />
                Download Final CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#ebeee9] bg-[#f8f9f7] text-[11px] font-semibold text-[#5c6168]">
                  <th className="px-5 py-3">Prospect</th>
                  <th className="px-3 py-3">Verified Email</th>
                  <th className="px-3 py-3">AI Icebreaker ({activeJob.personaPrompt})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2f4f0]">
                {activeJob.leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#f8f9f7]">
                    <td className="px-5 py-3.5 align-top">
                      <div className="font-semibold text-[#141518]">{lead.fullName}</div>
                      <div className="text-[11px] text-[#5c6168]">
                        {lead.title} · {lead.company}
                      </div>
                      <div className="text-[10px] text-[#8a9099]">{lead.location}</div>
                    </td>
                    <td className="px-3 py-3.5 align-top">
                      <div className="font-mono text-[11.5px] font-medium text-[#141518]">
                        {lead.email || <span className="text-[#8a9099]">No email found</span>}
                      </div>
                      <span className="mt-1 inline-block rounded-full bg-[#e3ff66] px-2 py-0.5 text-[10px] font-semibold text-[#141518]">
                        {lead.emailStatus} · {lead.confidence}%
                      </span>
                    </td>
                    <td className="max-w-md px-3 py-3.5 align-top text-[11.5px] leading-relaxed text-[#383c42]">
                      {lead.icebreaker ? (
                        <>&ldquo;{lead.icebreaker}&rdquo;</>
                      ) : (
                        <span className="text-[#8a9099]">Not generated</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
