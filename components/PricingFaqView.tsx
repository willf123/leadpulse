"use client";

import React, { useState } from "react";
import { WorkspaceState } from "@/lib/types";
import { Check, ChevronDown, Sparkles } from "lucide-react";

interface PricingFaqViewProps {
  workspace: WorkspaceState;
  onSwitchPlan: (plan: WorkspaceState["plan"]) => Promise<void>;
}

const PLANS: {
  name: WorkspaceState["plan"];
  monthly: number;
  annual: number;
  credits: string;
  desc: string;
  featured?: boolean;
  perks: string[];
}[] = [
  {
    name: "Starter",
    monthly: 0,
    annual: 0,
    credits: "50 free credits",
    desc: "No credit card required. Install in 30 seconds.",
    perks: [
      "50 verified email credits / mo",
      "LinkedIn Chrome Extension",
      "Single & bulk verification",
      "CSV export",
    ],
  },
  {
    name: "Growth",
    monthly: 49,
    annual: 29,
    credits: "10,000 credits / mo",
    desc: "Built for SDRs & founders scaling daily outbound.",
    perks: [
      "10,000 verified credits / mo",
      "Sales Navigator & Recruiter",
      "Bulk CSV enrichment (25K rows)",
      "Email Finder & Company API",
    ],
  },
  {
    name: "Scale",
    monthly: 199,
    annual: 119,
    credits: "600,000 credits / yr",
    desc: "High-velocity revenue teams running multi-channel outreach.",
    featured: true,
    perks: [
      "600,000 verified email credits",
      "AI seniority & buyer-intent tags",
      "250,000-row bulk sheet uploads",
      "CRM sync & MCP Server access",
    ],
  },
  {
    name: "Enterprise",
    monthly: 499,
    annual: 299,
    credits: "2,000,000+ credits",
    desc: "Dedicated enrichment infrastructure & custom SLA.",
    perks: [
      "2M+ custom credit pools",
      "Dedicated MX verification nodes",
      "SSO, RBAC & GDPR DPA",
      "Dedicated solutions engineer",
    ],
  },
];

const FAQS = [
  {
    q: "How accurate is LeadPulse email verification?",
    a: "Every email is tested in real time before export using syntax validation, disposable domain filtering, live MX record checks, and pattern scoring — achieving 97% accuracy with near-zero bounces.",
  },
  {
    q: "How does the LinkedIn Chrome Extension work?",
    a: "Open any LinkedIn profile, standard search, Sales Navigator, or Recruiter page. Select individual leads or entire pages, and save verified business emails directly into your lists.",
  },
  {
    q: "Can I enrich spreadsheets without LinkedIn?",
    a: "Yes. Upload any CSV, Excel, or Google Sheet containing names and company domains in Bulk Enrichment to resolve verified emails, seniority, department, and buyer-intent tags.",
  },
  {
    q: "Do I need a credit card to get started?",
    a: "No. Start free with 50 credits, no credit card required, and upgrade anytime with up to 40% off annual plans.",
  },
];

export function PricingFaqView({ workspace, onSwitchPlan }: PricingFaqViewProps) {
  const [annual, setAnnual] = useState(true);
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
    <div className="flex flex-col gap-4">
      {/* Promo Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] bg-[#141518] px-6 py-4 text-white">
        <div className="flex items-center gap-2.5 text-xs font-medium">
          <span className="rounded-full bg-[#e3ff66] px-2.5 py-0.5 text-[11px] font-bold text-[#141518]">
            SAVE UP TO 40%
          </span>
          <span>
            CYBER DEAL · Verified business emails & data enrichment for modern sales teams
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-full bg-[#282a2f] p-1 text-xs font-semibold">
          <button
            onClick={() => setAnnual(false)}
            className={`rounded-full px-3 py-1 transition ${
              !annual ? "bg-white text-[#141518]" : "text-[#a4a9b2]"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setAnnual(true)}
            className={`rounded-full px-3 py-1 transition ${
              annual ? "bg-[#e3ff66] text-[#141518]" : "text-[#a4a9b2]"
            }`}
          >
            Annual (-40%)
          </button>
        </div>
      </div>

      {/* Pricing Bento Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((plan) => {
          const isCurrent = workspace.plan === plan.name;
          const price = annual ? plan.annual : plan.monthly;
          return (
            <div
              key={plan.name}
              className={`flex flex-col justify-between rounded-[26px] p-5 ${
                plan.featured
                  ? "bg-[#e3ff66] text-[#141518]"
                  : "bg-white text-[#141518] shadow-[0_1px_2px_rgba(20,21,24,0.04)]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{plan.name}</span>
                  {plan.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#141518] px-2.5 py-0.5 text-[10px] font-semibold text-[#e3ff66]">
                      <Sparkles className="h-3 w-3" /> Popular
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight">${price}</span>
                  <span className="text-xs opacity-70">/mo</span>
                </div>
                <div className="mt-1 text-xs font-semibold">{plan.credits}</div>
                <p className="mt-2 text-xs opacity-75">{plan.desc}</p>

                <ul className="mt-4 space-y-2 border-t border-black/10 pt-4 text-xs">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => onSwitchPlan(plan.name)}
                className={`mt-6 w-full rounded-full py-2.5 text-xs font-semibold transition ${
                  isCurrent
                    ? "bg-black/15 text-[#141518]"
                    : "bg-[#141518] text-white hover:bg-[#282a2f]"
                }`}
              >
                {isCurrent ? "Current Active Plan" : `Select ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* FAQ Accordion */}
      <div className="rounded-[26px] bg-white p-6 shadow-[0_1px_2px_rgba(20,21,24,0.04)]">
        <h3 className="text-lg font-semibold text-[#141518]">
          Frequently Asked Questions
        </h3>
        <div className="mt-4 space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-[#f2f4f0] px-4 py-3"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between text-left text-xs font-semibold text-[#141518]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-xs leading-relaxed text-[#5c6168]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
