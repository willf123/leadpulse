"use client";

import React, { useState } from "react";
import { INITIAL_CONFIG } from "@/lib/seed-data";
import { IntegrationConfig, IntegrationStatus } from "@/lib/types";
import { Check, Cpu, Database, Globe, KeyRound, Save, Send } from "lucide-react";

interface ConfigurationViewProps {
  config?: IntegrationConfig;
  integrations?: IntegrationStatus;
  onConfigSaved: (next: IntegrationConfig) => void;
}

const inputClass =
  "w-full rounded-full border border-[#e3e6e0] bg-[#f2f4f0] px-4 py-2 font-mono text-[11px] outline-none focus:border-[#141518] focus:bg-white";

function StatusBadge({ connected, offLabel }: { connected: boolean; offLabel: string }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
        connected ? "bg-[#e3ff66] text-[#141518]" : "bg-[#f2f4f0] text-[#5c6168]"
      }`}
    >
      {connected ? "Key set" : offLabel}
    </span>
  );
}

/** Shows where a secret lives instead of an input box: keys are never sent to the browser. */
function EnvKeyRow({ name, connected }: { name: string; connected: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-[#f7f8f5] px-3.5 py-2.5">
      <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#5c6168]" />
      <code className="font-mono text-[11px] font-semibold text-[#141518]">{name}</code>
      <span className="ml-auto text-[10.5px] text-[#5c6168]">
        {connected ? "found in environment" : "not set: add it to .env and restart"}
      </span>
    </div>
  );
}

function Card({
  icon,
  title,
  subtitle,
  badge,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  badge: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[26px] bg-white p-5 shadow-[0_1px_2px_rgba(20,21,24,0.04)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2f4f0] text-[#141518]">
            {icon}
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#141518]">{title}</h3>
            <p className="text-[11px] text-[#5c6168]">{subtitle}</p>
          </div>
        </div>
        {badge}
      </div>
      <div className="mt-4 space-y-3">{children}</div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1 block text-[11px] font-semibold text-[#5c6168]">{children}</label>;
}

export function ConfigurationView({ config, integrations, onConfigSaved }: ConfigurationViewProps) {
  const [form, setForm] = useState<IntegrationConfig>(config ?? INITIAL_CONFIG);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const status = integrations ?? {
    apify: false,
    anymailfinder: false,
    anthropic: false,
    instantly: false,
    publicApi: false,
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Failed to save configuration");
      } else if (data?.config) {
        onConfigSaved(data.config);
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 2500);
      }
    } catch {
      setError("Failed to save configuration");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] bg-white px-6 py-4 shadow-[0_1px_2px_rgba(20,21,24,0.04)]">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#141518]">
            Pipeline Configuration
          </h2>
          <p className="text-xs text-[#5c6168]">
            API keys are read from <code className="font-mono">.env</code> on the server and never
            stored or shown here. Without <code className="font-mono">APIFY_API_TOKEN</code>, scrape
            jobs run in demo mode with sample profiles.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#141518] px-5 py-2.5 text-xs font-semibold text-[#e3ff66] transition hover:bg-[#282a2f]"
        >
          {savedToast ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
          {savedToast ? "Saved Configuration" : saving ? "Saving..." : "Save Configuration"}
        </button>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">{error}</div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card
          icon={<Database className="h-4 w-4" />}
          title="1. Apify Search Extraction"
          subtitle="code_crafter/leads-finder actor"
          badge={<StatusBadge connected={status.apify} offLabel="Demo mode" />}
        >
          <EnvKeyRow name="APIFY_API_TOKEN" connected={status.apify} />
          <div>
            <Label>Actor ID</Label>
            <input
              type="text"
              value={form.apifyActorId}
              onChange={(e) => setForm({ ...form, apifyActorId: e.target.value })}
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-[#8a9099]">
              The pipeline sends leads-finder inputs (job titles, location, company keywords), so
              another actor needs the same input format.
            </p>
          </div>
        </Card>

        <Card
          icon={<Globe className="h-4 w-4" />}
          title="2. Anymailfinder Enrichment"
          subtitle="Looks up emails the search didn't return"
          badge={<StatusBadge connected={status.anymailfinder} offLabel="Skipped" />}
        >
          <EnvKeyRow name="ANYMAILFINDER_API_KEY" connected={status.anymailfinder} />
          <p className="text-[11px] text-[#8a9099]">
            Optional. Without it, leads keep only the emails Apify returned; the rest are left blank.
          </p>
        </Card>

        <Card
          icon={<Cpu className="h-4 w-4" />}
          title="3. AI Personalization (Anthropic)"
          subtitle="One opening line per lead"
          badge={<StatusBadge connected={status.anthropic} offLabel="Template lines" />}
        >
          <EnvKeyRow name="ANTHROPIC_API_KEY" connected={status.anthropic} />
          <div>
            <Label>Model</Label>
            <input
              type="text"
              value={form.anthropicModel}
              onChange={(e) => setForm({ ...form, anthropicModel: e.target.value })}
              className={inputClass}
            />
          </div>
        </Card>

        <Card
          icon={<Send className="h-4 w-4" />}
          title="4. Instantly.ai Export"
          subtitle="Adds leads and opening lines to a campaign"
          badge={<StatusBadge connected={status.instantly} offLabel="CSV only" />}
        >
          <EnvKeyRow name="INSTANTLY_API_KEY" connected={status.instantly} />
          <div>
            <Label>Campaign ID</Label>
            <input
              type="text"
              value={form.instantlyCampaignId}
              onChange={(e) => setForm({ ...form, instantlyCampaignId: e.target.value })}
              placeholder="01a238ca-9903-7d9b-a020-..."
              className={inputClass}
            />
          </div>
        </Card>
      </div>
    </form>
  );
}
