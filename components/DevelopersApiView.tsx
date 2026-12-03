"use client";

import React, { useState } from "react";
import { Check, Code2, Copy, Play, Terminal } from "lucide-react";

export function DevelopersApiView() {
  const [endpoint, setEndpoint] = useState<"email" | "company">("email");
  const [fullName, setFullName] = useState("Marcus Whitfield");
  const [domain, setDomain] = useState("harborline.co");
  const [title, setTitle] = useState("Manager, Mobility Sales");
  const [responseJson, setResponseJson] = useState<string>(
    JSON.stringify(
      {
        ok: true,
        api_version: "2026-01",
        data: {
          full_name: "Marcus Whitfield",
          email: "m.whitfield@harborline.co",
          verification_status: "verified",
          confidence_score: 98,
          mx_valid: true,
          mx_provider: "Google Workspace",
          seniority: "Manager",
          department: "Sales",
          buyer_intent: "Active Buying",
        },
      },
      null,
      2
    )
  );
  const [running, setRunning] = useState(false);
  // Held in memory only for this tab; never stored.
  const [apiKey, setApiKey] = useState("");
  const [copied, setCopied] = useState(false);

  const runLiveTest = async () => {
    setRunning(true);
    try {
      const url =
        endpoint === "email"
          ? `/api/v1/email-finder?fullName=${encodeURIComponent(
              fullName
            )}&domain=${encodeURIComponent(domain)}&title=${encodeURIComponent(title)}`
          : `/api/v1/company-enrich?domain=${encodeURIComponent(domain)}`;
      const res = await fetch(url, {
        headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : {},
      });
      const data = await res.json();
      setResponseJson(JSON.stringify({ status: res.status, ...data }, null, 2));
    } catch {
      setResponseJson(JSON.stringify({ error: "Request failed" }, null, 2));
    } finally {
      setRunning(false);
    }
  };

  const mcpConfig = `{
  "mcpServers": {
    "leadpulse": {
      "command": "npx",
      "args": ["-y", "@leadpulse/mcp-server"],
      "env": {
        "LEADPULSE_API_KEY": "<your LEADPULSE_API_KEY>"
      }
    }
  }
}`;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: Live API Playground */}
      <div className="rounded-[26px] bg-white p-6 shadow-[0_1px_2px_rgba(20,21,24,0.04)] lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e3ff66] text-[#141518]">
              <Code2 className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-[#141518]">
                Developer API Playground
              </h2>
              <p className="text-xs text-[#5c6168]">
                Email Finder API, Company Data API, Company Enrichment API & MCP Server
              </p>
            </div>
          </div>

          <div className="flex rounded-full bg-[#f2f4f0] p-1 text-xs font-semibold">
            <button
              onClick={() => setEndpoint("email")}
              className={`rounded-full px-3 py-1 transition ${
                endpoint === "email" ? "bg-[#141518] text-white" : "text-[#5c6168]"
              }`}
            >
              Email Finder API
            </button>
            <button
              onClick={() => setEndpoint("company")}
              className={`rounded-full px-3 py-1 transition ${
                endpoint === "company" ? "bg-[#141518] text-white" : "text-[#5c6168]"
              }`}
            >
              Company Data API
            </button>
          </div>
        </div>

        <div className="mt-5">
          <label className="mb-1 block text-[11px] font-semibold text-[#5c6168]">
            API Key <span className="font-normal">(the LEADPULSE_API_KEY value from the server&apos;s .env, sent as a Bearer token)</span>
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste your API key"
            autoComplete="off"
            className="w-full rounded-full border border-[#e3e6e0] bg-[#f2f4f0] px-3.5 py-2 font-mono text-xs text-[#141518] outline-none focus:border-[#141518]"
          />
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {endpoint === "email" && (
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#5c6168]">
                Full Name
              </label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-full border border-[#e3e6e0] bg-[#f2f4f0] px-3.5 py-2 text-xs font-medium text-[#141518] outline-none focus:border-[#141518]"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#5c6168]">
              Company Domain
            </label>
            <input
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full rounded-full border border-[#e3e6e0] bg-[#f2f4f0] px-3.5 py-2 text-xs font-medium text-[#141518] outline-none focus:border-[#141518]"
            />
          </div>

          {endpoint === "email" && (
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#5c6168]">
                Job Title (for AI tags)
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-full border border-[#e3e6e0] bg-[#f2f4f0] px-3.5 py-2 text-xs font-medium text-[#141518] outline-none focus:border-[#141518]"
              />
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#f2f4f0] px-4 py-2.5">
          <code className="truncate font-mono text-[11px] text-[#141518]">
            GET{" "}
            {endpoint === "email"
              ? `/api/v1/email-finder?fullName=${encodeURIComponent(fullName)}&domain=${domain}`
              : `/api/v1/company-enrich?domain=${domain}`}
          </code>
          <button
            onClick={runLiveTest}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141518] px-4 py-1.5 text-xs font-semibold text-[#e3ff66] transition hover:bg-[#282a2f]"
          >
            <Play className="h-3 w-3 fill-current" />
            {running ? "Executing..." : "Send Request"}
          </button>
        </div>

        <pre className="mt-4 max-h-[290px] overflow-auto rounded-[22px] bg-[#141518] p-4 font-mono text-[11.5px] leading-relaxed text-[#e3ff66]">
          {responseJson}
        </pre>
      </div>

      {/* Right: MCP Server & Endpoints Reference */}
      <div className="flex flex-col gap-4 lg:col-span-5">
        <div className="rounded-[26px] bg-[#141518] p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#e3ff66]">
              <Terminal className="h-4 w-4" />
              <span>Model Context Protocol (MCP) Server</span>
            </div>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(mcpConfig);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#282a2f] px-3 py-1 text-[11px] font-medium text-white hover:bg-[#35383f]"
            >
              {copied ? <Check className="h-3 w-3 text-[#e3ff66]" /> : <Copy className="h-3 w-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-2 text-xs text-[#a4a9b2]">
            Connect Claude, Cursor, or Antigravity directly to your verified B2B lead finder and enrichment pipelines.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#1f2126] p-4 font-mono text-[11px] text-[#e6e9e2]">
            {mcpConfig}
          </pre>
        </div>

        <div className="rounded-[26px] bg-[#ebeee9] p-5">
          <h3 className="text-sm font-semibold text-[#141518]">Included API Suites</h3>
          <div className="mt-3 space-y-2 text-xs">
            {[
              ["Email Finder API", "Resolve & MX-verify emails from name + domain"],
              ["Company Data API", "Firmographics, headcount, HQ & industry tags"],
              ["Company Enrichment API", "Bulk domain enrichment with 97% SLA"],
              ["MCP Server", "Native AI agent tool bindings for outreach"],
            ].map(([name, desc]) => (
              <div key={name} className="rounded-2xl bg-white px-4 py-2.5">
                <div className="font-semibold text-[#141518]">{name}</div>
                <div className="text-[11px] text-[#5c6168]">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
