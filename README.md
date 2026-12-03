# LeadPulse

A B2B lead generation workspace that finds contacts, fills in their work emails, writes a personalized cold-email opening line for each one, and hands the finished list to an outreach tool, all from one form.

**Portfolio project by William Fiore.** It runs entirely in demo mode with sample data, so you can try every screen without any API keys. The live integrations are fully implemented and switch on when keys are provided.

![Scrape job with completed pipeline](docs/screenshots/scrape-job.png)

## What it does

A scrape job runs a four-stage pipeline and shows each stage's progress live:

| Stage | Service | What happens |
|---|---|---|
| 1. Search | [Apify](https://apify.com) `code_crafter/leads-finder` | Finds contacts by job title, location and company keywords. The app starts the actor run, waits for it to finish and reads the dataset. |
| 2. Emails | [Anymailfinder](https://anymailfinder.com) | Looks up work emails for contacts the search returned without one. |
| 3. Personalization | [Claude](https://www.anthropic.com) via the Anthropic SDK | Writes one opening line per lead from a chosen persona prompt (default, pain-point audit, executive ROI). |
| 4. Output | CSV + [Instantly](https://instantly.ai) | Saves the leads to a list, offers a CSV download and adds them to an Instantly campaign. |

The rest of the workspace includes:

- **Bulk CSV verifier:** upload a CSV of names and domains. Each row gets real DNS MX lookups plus checks for disposable domains and role addresses such as `info@`.
- **Lead finder and saved lists:** filter a sample contact directory and organize leads into lists.
- **Orders:** history of every scrape job, with re-export to CSV or Instantly.
- **Public REST API:** `/api/v1/email-finder` and `/api/v1/company-enrich`, protected by an API key and rate-limited, with an in-app playground.
- **Marketing site** at `/landing`.

| Configuration | Marketing site |
|---|---|
| ![Configuration page](docs/screenshots/configuration.png) | ![Landing page](docs/screenshots/landing.png) |

## Engineering notes

- **Secrets stay on the server.** API keys are read only from environment variables (`lib/env.ts`, marked `server-only`). They are never saved to the data file or sent to the browser; the UI only receives whether each key is set.
- **Failures are visible.** In live mode, a failed API call fails the job at the right stage with the provider's error message. The pipeline never quietly swaps in sample data. Missing emails stay blank instead of being guessed.
- **Demo mode is explicit.** With no Apify key, jobs use sample profiles, and every stage, table and badge says so. Demo jobs can't be pushed to Instantly.
- **Honest email checking.** The verifier only calls an address "verified" when a provider confirmed it. A pattern-guessed address on a domain with valid MX records is reported as unverified, with the reason.
- **Public API protection.** Bearer or `x-api-key` authentication with a constant-time key comparison, plus a per-IP fixed-window rate limit that returns `429` with `Retry-After` and `X-RateLimit-*` headers.
- **Claude integration.** Uses the official `@anthropic-ai/sdk`, low effort for single-sentence output, server-side refusal fallbacks, and stops the stage on errors that would repeat for every lead (bad key, unknown model) while tolerating one-off failures.
- **Concurrency.** Email lookups and AI calls run with a small concurrency limit to stay inside provider rate limits.

## Tech stack

Next.js 15 (App Router, route handlers) · React 19 · TypeScript · Tailwind CSS 4 · Anthropic SDK · lucide-react

## Running it locally

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Everything works in demo mode without any keys.

### Optional: live mode

Copy `.env.example` to `.env`, fill in any keys you have, and restart the dev server:

| Variable | Enables |
|---|---|
| `APIFY_API_TOKEN` | Real lead search (otherwise demo mode) |
| `ANYMAILFINDER_API_KEY` | Email lookups for contacts without one |
| `ANTHROPIC_API_KEY` | Claude-written opening lines (otherwise templates) |
| `INSTANTLY_API_KEY` | Pushing leads to the campaign set on the Configuration page |
| `LEADPULSE_API_KEY` | The public `/api/v1` endpoints (off when unset) |
| `LEADPULSE_RATE_LIMIT_PER_MIN` | Public API rate limit per IP (default 60) |

## Project structure

```
app/
  page.tsx                 Workspace (dashboard)
  landing/page.tsx         Marketing site
  api/                     Route handlers: workspace, leads, config, scrape-jobs, enrich, v1 public API
components/                One component per workspace view
lib/
  scrape-pipeline.ts       The four-stage job runner
  integrations/            Apify, Anymailfinder, Claude and Instantly clients
  verifier.ts              DNS MX and address checks
  api-auth.ts              Public API key check and rate limiting
  env.ts                   Server-only access to secrets
  store.ts                 JSON file storage in .data/
```

## Limitations

This is a single-user demo, not a production service. Data is stored in a local JSON file, the dashboard routes have no login, and the rate limiter is in memory (one server process). A real deployment would add a database, authentication and a shared rate-limit store.

The product, its customers, testimonials and statistics are fictional.

## Author

Designed and built by **William Fiore** · [github.com/willf123](https://github.com/willf123)
