"use client";

import React, { useState } from "react";
import { ScrapeJob } from "@/lib/types";
import { exportScrapedLeadsToCsv } from "@/lib/csv";
import {
  CheckCircle2,
  Clock,
  Download,
  Plus,
  Send,
  Sparkles,
} from "lucide-react";

interface OrdersViewProps {
  jobs: ScrapeJob[];
  onRefreshJobs: () => void;
  onNewJob: () => void;
}

export function OrdersView({ jobs, onRefreshJobs, onNewJob }: OrdersViewProps) {
  const [selectedId, setSelectedId] = useState<string>(jobs[0]?.id || "");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const selectedJob = jobs.find((j) => j.id === selectedId) || jobs[0];

  const handleInstantlyExport = async (jobId: string) => {
    setExporting(true);
    setExportError(null);
    try {
      const res = await fetch("/api/scrape-jobs/instantly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setExportError(data?.error || "Instantly export failed");
      }
      onRefreshJobs();
    } catch {
      setExportError("Instantly export failed");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: Orders History List */}
      <div className="rounded-[26px] bg-white p-5 shadow-[0_1px_2px_rgba(20,21,24,0.04)] lg:col-span-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#141518]">Orders</h3>
            <p className="text-xs text-[#5c6168]">
              {jobs.length} scrape workflow {jobs.length === 1 ? "run" : "runs"}
            </p>
          </div>
          <button
            onClick={onNewJob}
            className="inline-flex items-center gap-1 rounded-full bg-[#141518] px-3.5 py-1.5 text-xs font-semibold text-[#e3ff66] hover:bg-[#282a2f]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Job
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {jobs.map((job) => {
            const isActive = job.id === selectedJob?.id;
            return (
              <div
                key={job.id}
                onClick={() => setSelectedId(job.id)}
                className={`cursor-pointer rounded-2xl p-3.5 transition ${
                  isActive
                    ? "bg-[#141518] text-white"
                    : "bg-[#f2f4f0] text-[#141518] hover:bg-[#ebeee9]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="line-clamp-1 text-xs font-semibold">{job.jobName}</p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      job.status === "completed"
                        ? "bg-[#e3ff66] text-[#141518]"
                        : "bg-white/20 text-white"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>

                <div
                  className={`mt-2 flex items-center justify-between text-[11px] ${
                    isActive ? "text-[#a4a9b2]" : "text-[#5c6168]"
                  }`}
                >
                  <span>
                    {job.verifiedCount} verified / {job.extractedCount} leads
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(job.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Selected Order Detail */}
      <div className="min-w-0 rounded-[26px] bg-white p-5 shadow-[0_1px_2px_rgba(20,21,24,0.04)] lg:col-span-8">
        {selectedJob ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ebeee9] pb-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold text-[#141518]">
                    {selectedJob.jobName}
                  </h3>
                  <span className="rounded-full bg-[#e3ff66] px-2.5 py-0.5 text-[10px] font-bold text-[#141518]">
                    {selectedJob.personaPrompt}
                  </span>
                </div>
                <p className="mt-1 truncate font-mono text-[11px] text-[#8a9099]">
                  {selectedJob.search
                    ? [
                        selectedJob.search.jobTitles.join(", "),
                        selectedJob.search.locations.join(", "),
                        selectedJob.search.companyKeywords.join(", "),
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    : selectedJob.salesNavUrl}
                  {selectedJob.mode === "demo" && " · demo data"}
                </p>
                {exportError && (
                  <p className="mt-1.5 text-[11px] font-medium text-red-600">{exportError}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleInstantlyExport(selectedJob.id)}
                  disabled={exporting || selectedJob.instantlyExported}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#f2f4f0] px-3.5 py-2 text-xs font-semibold text-[#141518] transition hover:bg-[#e3ff66] disabled:opacity-60"
                >
                  {selectedJob.instantlyExported ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  {selectedJob.instantlyExported ? "Synced to Instantly" : "Push to Instantly"}
                </button>

                <button
                  onClick={() =>
                    exportScrapedLeadsToCsv(
                      selectedJob.leads,
                      `${selectedJob.jobName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#141518] px-4 py-2 text-xs font-semibold text-white hover:bg-[#282a2f]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {selectedJob.leads.map((lead) => (
                <div
                  key={lead.id}
                  className="rounded-2xl bg-[#f2f4f0] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-[#141518]">
                        {lead.fullName}
                      </span>
                      <span className="ml-2 text-[11px] text-[#5c6168]">
                        {lead.title} @ {lead.company} ({lead.location})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#141518]">
                        {lead.email}
                      </span>
                      <span className="rounded-full bg-[#e3ff66] px-2 py-0.5 text-[10px] font-bold text-[#141518]">
                        {lead.confidence}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-white px-3 py-2 text-[11.5px] text-[#383c42]">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#141518]" />
                    <span>{lead.icebreaker}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="py-12 text-center text-xs text-[#8a9099]">
            No scrape jobs yet. Launch your first workflow in Scrape Leads.
          </div>
        )}
      </div>
    </div>
  );
}
