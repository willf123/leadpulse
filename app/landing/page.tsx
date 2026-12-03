"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SEEDED_DIRECTORY_LEADS } from "@/lib/seed-data";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Database,
  FileSpreadsheet,
  Puzzle,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";

// Sample testimonials for this portfolio demo. The people and companies are fictional.
const TESTIMONIALS = [
  {
    quote:
      "We went from copying names out of LinkedIn by hand to a verified list with opening lines in one run. Setup took an afternoon.",
    author: "Jordan Hale",
    role: "Head of Sales, Brightwater Analytics (sample)",
  },
  {
    quote:
      "The bulk CSV check caught the disposable and role addresses before they hit our sequences. Our bounce rate finally stopped creeping up.",
    author: "Maya Ortiz",
    role: "RevOps Lead, Corbel Logistics (sample)",
  },
  {
    quote:
      "Being able to swap persona prompts per campaign means the first line actually sounds like us, not a template.",
    author: "Sam Whitaker",
    role: "Founder, Lantern & Co (sample)",
  },
  {
    quote:
      "The pipeline view makes it obvious which step failed and why, so nothing quietly goes out with bad data.",
    author: "Priya Nair",
    role: "Growth Manager, Northfield Labs (sample)",
  },
];

const FAQS = [
  {
    q: "How do I start with 50 free credits?",
    a: "Launch the LeadPulse workspace directly — no credit card required. You get 50 verified credits immediately to test LinkedIn enrichment, Lead Database exports, and Bulk CSV verification.",
  },
  {
    q: "How are emails verified before export?",
    a: "Every contact undergoes real-time syntax, role-account, disposable server, and live DNS MX validation so your outbound sequences stay bounce-free at 97% accuracy.",
  },
  {
    q: "Does the extension support Sales Navigator and Recruiter?",
    a: "Yes. Extract individual profiles or multi-page search results across standard LinkedIn, Sales Navigator, and Recruiter into organized lists.",
  },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const previewProfiles = SEEDED_DIRECTORY_LEADS.slice(0, 7);

  return (
    <div className="min-h-screen bg-[#f2f4f0] text-[#141518]">
      {/* Top Cyber Promo Strip */}
      <div className="bg-[#141518] px-4 py-2 text-center text-xs font-medium text-white">
        <span className="mr-2 rounded-full bg-[#e3ff66] px-2.5 py-0.5 text-[10px] font-bold text-[#141518]">
          CYBER MONDAY
        </span>
        Save up to 40% on LeadPulse — ends soon ·{" "}
        <Link href="/" className="underline decoration-[#e3ff66] underline-offset-4">
          View Pricing & Workspace
        </Link>
      </div>

      {/* Header Navbar */}
      <header className="mx-auto flex max-w-[1320px] items-center justify-between px-4 py-5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#141518] text-[#e3ff66]">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="text-lg font-bold tracking-tight">LeadPulse</span>
        </div>

        <nav className="hidden items-center gap-2 md:flex">
          {[
            ["Product", "#features"],
            ["Developers", "/"],
            ["Resources", "#faq"],
            ["Pricing", "/"],
          ].map(([label, href]) => (
            <Link
              key={label}
              href={href}
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#141518] transition hover:bg-[#ebeee9]"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141518] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#282a2f]"
          >
            Open App Workspace
            <ArrowUpRight className="h-3.5 w-3.5 text-[#e3ff66]" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-[1320px] px-4 pt-6 pb-12 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3ff66] px-3.5 py-1 text-xs font-semibold text-[#141518]">
              Trusted by 2M+ sales professionals worldwide
            </span>

            <h1 className="mt-5 text-[42px] leading-[1.08] font-semibold tracking-[-0.03em] text-[#141518] sm:text-[54px]">
              Find and enrich leads.{" "}
              <span className="inline-block rounded-2xl bg-[#e3ff66] px-3 py-0.5">
                Grow revenue.
              </span>
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#5c6168]">
              Get verified business emails, qualified leads, and enriched data at scale. Free to start — no credit card required.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-[#141518] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#282a2f]"
              >
                Start with 50 Free Credits
                <ArrowRight className="h-4 w-4 text-[#e3ff66]" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3.5 text-sm font-semibold text-[#141518] shadow-2xs transition hover:bg-[#ebeee9]"
              >
                Try Live Extension
              </Link>
            </div>

            <div className="mt-6 flex items-center gap-3 text-xs text-[#5c6168]">
              <div className="flex items-center gap-0.5 text-[#141518]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-[#141518]" />
                ))}
              </div>
              <span className="font-semibold text-[#141518]">Portfolio demo</span>
              <span>· Ratings, stats and testimonials on this page are illustrative</span>
            </div>
          </div>

          {/* Interactive Hero Product Showcase matching Skrapp extension copy */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[28px] border border-[#dfe2dc] bg-white p-4 shadow-md sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#f2f4f0] px-4 py-2.5 text-xs">
                <div className="flex items-center gap-2 font-semibold">
                  <span className="rounded bg-[#0a66c2] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    in
                  </span>
                  <span>linkedin.com · &quot;sales managers&quot;</span>
                </div>
                <span className="rounded-full bg-[#e3ff66] px-2.5 py-0.5 text-[11px] font-semibold">
                  7/7 selected · 7 Emails found
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {previewProfiles.slice(0, 6).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-2xl bg-[#f8f9f7] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#141518]">
                        {p.fullName} · {p.connectionDegree}
                      </p>
                      <p className="truncate text-[11px] text-[#5c6168]">
                        {p.title} @ {p.company}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] font-semibold text-[#141518]">
                        {p.email}
                      </p>
                    </div>
                    <span className="ml-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#141518] text-[#e3ff66]">
                      <Check className="h-3 w-3" />
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#141518] px-4 py-3 text-xs text-white">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-[#e3ff66]">
                    7 Profiles saved
                  </span>
                  <span className="text-[#a4a9b2]">Used credits 32,093 / 600K</span>
                </div>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 rounded-full bg-[#e3ff66] px-3 py-1 text-[11px] font-bold text-[#141518]"
                >
                  LinkedIn Leads <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="mx-auto max-w-[1320px] px-4 py-4 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            ["3B+", "Searches processed", "bg-white"],
            ["97%", "Email verification accuracy", "bg-[#e3ff66]"],
            ["200M+", "B2B leads", "bg-white"],
            ["40M+", "Company profiles", "bg-[#141518] text-white"],
          ].map(([stat, label, bg]) => (
            <div
              key={label}
              className={`rounded-[26px] p-6 shadow-[0_1px_2px_rgba(20,21,24,0.04)] ${bg}`}
            >
              <div className="text-3xl font-bold tracking-tight sm:text-4xl">
                {stat}
              </div>
              <div className="mt-1 text-xs font-medium opacity-75">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Everything You Need To Grow — 3 Bento Pillars */}
      <section id="features" className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="rounded-full bg-[#ebeee9] px-3 py-1 text-[11px] font-semibold text-[#5c6168]">
              EVERYTHING YOU NEED TO GROW
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#141518]">
              Built for accuracy. Built for scale.
            </h2>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141518] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Launch Interactive Dashboard <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {[
            {
              tag: "LEAD DATABASE",
              title: "A B2B lead finder built for outreach",
              desc: "Search 200M+ verified contacts across 40M+ companies, filter by role, industry, or location, and export the ones that match your ICP.",
              bullets: [
                "Search verified business emails across 200M+ decision-makers",
                "Filter by job title, company size, industry, or location",
                "Export to CSV, CRM, or sequencing tools in one click",
              ],
              icon: <Database className="h-5 w-5" />,
              cardClass: "bg-white",
            },
            {
              tag: "CHROME EXTENSION",
              title: "Find verified business emails on LinkedIn",
              desc: "Install our LinkedIn email finder, open any profile or Sales Navigator search, and get verified contact data in seconds.",
              bullets: [
                "Works on LinkedIn profiles, Sales Navigator, and Recruiter",
                "Resolves verified business emails and company data",
                "Save bulk results to lists and export anytime",
              ],
              icon: <Puzzle className="h-5 w-5" />,
              cardClass: "bg-[#e3ff66]",
            },
            {
              tag: "BULK ENRICHMENT",
              title: "Turn sheets into enriched leads",
              desc: "Upload a CSV of names and company domains — get back verified emails, job titles, seniority, and firmographic data.",
              bullets: [
                "Bulk email finder for CSV, Excel, or Google Sheets",
                "AI-powered seniority, department, and buyer-intent tagging",
                "97% accuracy, real-time verification, no bounces",
              ],
              icon: <FileSpreadsheet className="h-5 w-5" />,
              cardClass: "bg-white",
            },
          ].map((pillar) => (
            <div
              key={pillar.tag}
              className={`flex flex-col justify-between rounded-[26px] p-6 shadow-[0_1px_2px_rgba(20,21,24,0.04)] ${pillar.cardClass}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold tracking-wider uppercase opacity-70">
                    {pillar.tag}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#141518] text-[#e3ff66]">
                    {pillar.icon}
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-semibold tracking-tight">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed opacity-80">
                  {pillar.desc}
                </p>

                <ul className="mt-5 space-y-2.5 text-xs font-medium">
                  {pillar.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-1 text-xs font-bold underline underline-offset-4"
              >
                Open in Workspace <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews Grid */}
      <section className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-semibold tracking-tight">
            What sales teams could say (sample testimonials)
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.author}
              className="flex flex-col justify-between rounded-[24px] bg-white p-5 shadow-[0_1px_2px_rgba(20,21,24,0.04)]"
            >
              <p className="text-xs leading-relaxed text-[#5c6168]">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="mt-4 border-t border-[#f2f4f0] pt-3">
                <div className="text-xs font-semibold text-[#141518]">
                  {t.author}
                </div>
                <div className="text-[11px] text-[#8a9099]">{t.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ + Bottom CTA */}
      <section id="faq" className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-[26px] bg-white p-6 lg:col-span-7">
            <h3 className="text-xl font-semibold">Frequently asked questions</h3>
            <div className="mt-4 space-y-2.5">
              {FAQS.map((f, idx) => (
                <div key={f.q} className="rounded-2xl bg-[#f2f4f0] px-4 py-3">
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="flex w-full items-center justify-between text-left text-xs font-semibold"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition ${
                        openFaq === idx ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="mt-2 text-xs leading-relaxed text-[#5c6168]">
                      {f.a}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[26px] bg-[#141518] p-7 text-white lg:col-span-5">
            <div>
              <span className="rounded-full bg-[#e3ff66] px-3 py-1 text-[11px] font-bold text-[#141518]">
                FREE TO START
              </span>
              <h3 className="mt-4 text-3xl font-semibold tracking-tight">
                Get started today with 50 free credits
              </h3>
              <p className="mt-2 text-xs text-[#a4a9b2]">
                No credit card required. Runs in demo mode with sample data.
              </p>
            </div>

            <Link
              href="/"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#e3ff66] py-3.5 text-sm font-bold text-[#141518] transition hover:bg-[#d8f84e]"
            >
              Launch LeadPulse App <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5-Column Footer */}
      <footer className="mx-auto max-w-[1320px] border-t border-[#dfe2dc] px-4 py-10 text-xs text-[#5c6168] sm:px-6">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {[
            [
              "Product",
              [
                "LinkedIn Email Finder",
                "Sales Navigator Finder",
                "Browser Extension",
                "Email Finder",
                "Lead Finder",
                "Data Enrichment",
                "Company Search",
                "Pricing",
              ],
            ],
            [
              "Developers",
              [
                "API documentation",
                "Email Finder API",
                "Company Data API",
                "Company Enrichment API",
                "MCP server",
              ],
            ],
            [
              "Resources",
              [
                "Blog",
                "Help Center",
                "Video tutorials",
                "Changelog",
                "Email Glossary",
                "Sales Glossary",
              ],
            ],
            [
              "Company",
              [
                "Customer Success Stories",
                "Jobs",
                "Terms",
                "Data Policy",
                "GDPR Compliance",
              ],
            ],
            ["Legal", ["Cookie Policy", "Data Processing Agreement"]],
          ].map(([heading, links]) => (
            <div key={heading as string}>
              <h4 className="mb-3 font-semibold text-[#141518]">
                {heading as string}
              </h4>
              <ul className="space-y-1.5">
                {(links as string[]).map((l) => (
                  <li key={l}>
                    <Link href="/" className="hover:text-[#141518]">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between border-t border-[#e3e6e0] pt-6 text-[11px]">
          <span>
            LeadPulse is a portfolio project designed and built by{" "}
            <span className="font-semibold text-[#141518]">William Fiore</span>. It is not a real
            company.
          </span>
          <span>
            © 2026 William Fiore ·{" "}
            <a
              href="https://github.com/willf123"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#141518]"
            >
              github.com/willf123
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
