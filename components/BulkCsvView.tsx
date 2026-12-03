"use client";

import React, { useRef, useState } from "react";
import { BulkEnrichResult, BulkEnrichRowInput, LeadList, WorkspaceState } from "@/lib/types";
import { downloadCsv, parseCsvRows } from "@/lib/csv";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Play,
  ShieldAlert,
  Sparkles,
  Upload,
} from "lucide-react";

interface BulkCsvViewProps {
  lists: LeadList[];
  onWorkspaceSynced: (state: WorkspaceState) => void;
}

const SAMPLE_CSV = `First Name,Last Name,Job Title,Company,Domain
Marcus,Whitfield,Manager Mobility Sales,Harborline,harborline.co
Priya,Ramaswamy,Sales Manager,Harborline,harborline.co
Elena,Vance,VP of Revenue Operations,Northstar Cloud,northstarcloud.io
Callum,Mercer,Head of Outbound Sales,StackForge,stackforge.dev
Test,Bounce,Temp Lead,Disposable Co,mailinator.com
Sora,Takahashi,Chief Revenue Officer,Gridline AI,gridline.ai`;

export function BulkCsvView({ lists, onWorkspaceSynced }: BulkCsvViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [rows, setRows] = useState<BulkEnrichRowInput[]>(() => parseCsvRows(SAMPLE_CSV));
  const [fileName, setFileName] = useState("sample-outbound-leads.csv");
  const [targetListId, setTargetListId] = useState(lists[0]?.id || "list-linkedin");
  const [saveToList, setSaveToList] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<BulkEnrichResult[] | null>(null);
  const [summary, setSummary] = useState<{
    processed: number;
    verifiedCount: number;
    accuracyRate: number;
  } | null>(null);

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const parsed = parseCsvRows(text);
      if (parsed.length > 0) {
        setRows(parsed);
        setFileName(file.name);
        setResults(null);
        setSummary(null);
      }
    };
    reader.readAsText(file);
  };

  const handleLoadSample = () => {
    setRows(parseCsvRows(SAMPLE_CSV));
    setFileName("sample-outbound-leads.csv");
    setResults(null);
    setSummary(null);
  };

  const handleRunEnrichment = async () => {
    if (rows.length === 0) return;
    setProcessing(true);
    try {
      const res = await fetch("/api/enrich/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows,
          saveToListId: saveToList ? targetListId : undefined,
        }),
      });
      const data = await res.json();
      setResults(data.results || []);
      setSummary({
        processed: data.processed || 0,
        verifiedCount: data.verifiedCount || 0,
        accuracyRate: data.accuracyRate || 0,
      });
      if (data.workspaceState) {
        onWorkspaceSynced(data.workspaceState);
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleExportEnriched = () => {
    if (!results) return;
    downloadCsv(
      `enriched-${fileName}`,
      [
        "Name",
        "Email",
        "Status",
        "Confidence",
        "Seniority",
        "Department",
        "Buyer Intent",
        "Domain",
        "MX Provider",
        "Verification Notes",
      ],
      results.map((r) => [
        r.resolvedName,
        r.email,
        r.status,
        `${r.confidence}%`,
        r.seniority,
        r.department,
        r.intentTag,
        r.domain,
        r.mxProvider,
        r.reason,
      ])
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top Upload & Config Bento */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-[26px] bg-white p-6 shadow-[0_1px_2px_rgba(20,21,24,0.04)] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3ff66] px-3 py-1 text-[11px] font-semibold text-[#141518]">
                <Sparkles className="h-3 w-3" />
                97% Accuracy · Real-Time Verification · AI Intent Tagging
              </span>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#141518]">
                Turn Sheets Into Enriched Leads
              </h2>
              <p className="text-xs text-[#5c6168]">
                Upload a CSV of names and company domains — get back verified emails, seniority, department, and MX verification.
              </p>
            </div>

            <button
              onClick={handleLoadSample}
              className="rounded-full bg-[#f2f4f0] px-3.5 py-1.5 text-xs font-semibold text-[#141518] transition hover:bg-[#ebeee9]"
            >
              Reset Sample CSV
            </button>
          </div>

          {/* Dropzone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file) handleFileUpload(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-[22px] border border-dashed border-[#b8bdb4] bg-[#f8f9f7] px-6 py-7 text-center transition hover:border-[#141518] hover:bg-[#f2f4f0]"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
            />
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#141518] text-[#e3ff66]">
              <Upload className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-[#141518]">
              Drop your CSV here or click to browse
            </p>
            <p className="mt-1 text-xs text-[#5c6168]">
              Loaded: <span className="font-semibold text-[#141518]">{fileName}</span> ({rows.length} contacts queued)
            </p>
          </div>
        </div>

        {/* Action & Run Card */}
        <div className="flex flex-col justify-between rounded-[26px] bg-[#141518] p-6 text-white lg:col-span-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#e3ff66]">
              <FileSpreadsheet className="h-4 w-4" />
              <span>Bulk Enrichment Engine</span>
            </div>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight">
              {rows.length} Contacts Ready
            </h3>
            <p className="mt-1 text-xs text-[#8a9099]">
              Runs syntax check, disposable domain shield, MX lookup, and AI seniority/intent classification.
            </p>

            <div className="mt-5 space-y-3 rounded-2xl bg-[#1f2126] p-3.5 text-xs">
              <label className="flex cursor-pointer items-center justify-between">
                <span className="text-[#d2d5da]">Save valid leads to list</span>
                <input
                  type="checkbox"
                  checked={saveToList}
                  onChange={(e) => setSaveToList(e.target.checked)}
                  className="h-4 w-4 accent-[#e3ff66]"
                />
              </label>

              {saveToList && (
                <select
                  value={targetListId}
                  onChange={(e) => setTargetListId(e.target.value)}
                  className="w-full rounded-full bg-[#2a2d34] px-3 py-1.5 text-xs font-medium text-white outline-none"
                >
                  {lists.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <button
            onClick={handleRunEnrichment}
            disabled={processing || rows.length === 0}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#e3ff66] py-3 text-xs font-bold text-[#141518] transition hover:bg-[#d8f84e] disabled:opacity-40"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Verifying MX & Enriching…</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Enrich & Verify {rows.length} Contacts</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results Output */}
      {results && summary && (
        <div className="overflow-hidden rounded-[26px] bg-white shadow-[0_1px_2px_rgba(20,21,24,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebeee9] px-5 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#141518] px-3 py-1 text-xs font-semibold text-white">
                {summary.processed} Processed
              </span>
              <span className="rounded-full bg-[#e3ff66] px-3 py-1 text-xs font-semibold text-[#141518]">
                {summary.verifiedCount} Verified ({summary.accuracyRate}% deliverability)
              </span>
            </div>

            <button
              onClick={handleExportEnriched}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141518] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#282a2f]"
            >
              <Download className="h-3.5 w-3.5" />
              Download Enriched CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#ebeee9] bg-[#f8f9f7] text-[11px] font-semibold text-[#5c6168]">
                  <th className="px-5 py-3">Contact</th>
                  <th className="px-3 py-3">Resolved Email</th>
                  <th className="px-3 py-3">Verification</th>
                  <th className="px-3 py-3">AI Tags (Seniority & Intent)</th>
                  <th className="px-3 py-3">MX Infrastructure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2f4f0]">
                {results.map((r) => (
                  <tr key={r.id} className="hover:bg-[#f8f9f7]">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-[#141518]">{r.resolvedName}</div>
                      <div className="text-[11px] text-[#5c6168]">
                        {r.title || "Decision Maker"} · {r.company || r.domain}
                      </div>
                    </td>
                    <td className="px-3 py-3.5 font-mono text-[11.5px] font-medium text-[#141518]">
                      {r.email}
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          r.status === "verified"
                            ? "bg-[#e3ff66] text-[#141518]"
                            : r.status === "catch_all"
                              ? "bg-[#ebeee9] text-[#141518]"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {r.status === "invalid" ? (
                          <ShieldAlert className="h-3 w-3" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {r.status} · {r.confidence}%
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-[#f2f4f0] px-2.5 py-0.5 text-[10px] font-semibold text-[#141518]">
                          {r.seniority}
                        </span>
                        <span className="rounded-full bg-[#f2f4f0] px-2.5 py-0.5 text-[10px] font-semibold text-[#5c6168]">
                          {r.department}
                        </span>
                        <span className="rounded-full bg-[#141518] px-2.5 py-0.5 text-[10px] font-semibold text-[#e3ff66]">
                          {r.intentTag}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-[11px] text-[#5c6168]">
                      <div className="font-medium text-[#141518]">{r.mxProvider}</div>
                      <div className="text-[10px] text-[#8a9099]">{r.reason}</div>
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
