import "server-only";
import { DEMO_INDUSTRY_PROFILES } from "./demo-profiles";
import { getSecrets, Secrets } from "./env";
import { ApifyProfile, runLeadsFinder } from "./integrations/apify";
import { AnymailfinderFatalError, findPersonEmail } from "./integrations/anymailfinder";
import {
  createIcebreakerClient,
  DEFAULT_ANTHROPIC_MODEL,
  isFatalAnthropicError,
  writeIcebreaker,
} from "./integrations/icebreaker";
import { pushLeadsToInstantly } from "./integrations/instantly";
import { SEEDED_DIRECTORY_LEADS } from "./seed-data";
import { readWorkspace, saveLeadsToList, upsertScrapeJob } from "./store";
import {
  EmailStatus,
  IntegrationConfig,
  ScrapedLead,
  ScrapeJob,
  ScrapeSearch,
  ScrapeStage,
} from "./types";
import { buildCandidateEmail, inferSeniorityAndDepartment } from "./verifier";

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

/** Runs fn over items with at most `limit` in flight; results keep input order. */
async function mapLimit<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return results;
}

function buildInitialStages(): ScrapeStage[] {
  return [
    {
      step: 1,
      title: "1. Apify Search Extraction",
      subtitle: "Finding matching contacts with code_crafter/leads-finder",
      provider: "Apify",
      status: "running",
    },
    {
      step: 2,
      title: "2. Anymailfinder Enrichment",
      subtitle: "Finding emails the search didn't return",
      provider: "Anymailfinder",
      status: "pending",
    },
    {
      step: 3,
      title: "3. AI Personalization Generation",
      subtitle: "Writing an opening line for each lead with Claude",
      provider: "Anthropic Claude",
      status: "pending",
    },
    {
      step: 4,
      title: "4. Completion & Output",
      subtitle: "Compiling final CSV and Instantly export",
      provider: "CSV + Instantly",
      status: "pending",
    },
  ];
}

/**
 * Opening lines for demo mode, or live runs without an Anthropic key. They are
 * built from the lead's own fields, rotated so a demo table doesn't repeat itself,
 * and the stage detail always says they are templates.
 */
function templateIcebreaker(
  lead: { firstName: string; title: string; company: string; industry: string; location: string; companySize: string },
  personaPrompt: string,
  index: number
): string {
  const company = lead.company || "your team";
  const role = lead.title || "your role";
  const city = lead.location.split(",")[0] || "your market";
  const industry = lead.industry || "your space";
  const size = lead.companySize && lead.companySize !== "Unknown" ? `${lead.companySize}-person ` : "";
  const p = personaPrompt.toLowerCase();

  const lines = p.includes("audit")
    ? [
        `${lead.firstName}, most ${size}${industry} teams we talk to lose hours a week to manual list building. Is that true at ${company} too?`,
        `Quick one, ${lead.firstName}: how is ${company} keeping lead data fresh as the ${city} team grows?`,
        `${lead.firstName}, I put together a short benchmark on outbound bounce rates in ${industry} and ${company} came to mind.`,
      ]
    : p.includes("roi") || p.includes("executive")
      ? [
          `${lead.firstName}, as ${role} at ${company}, how are you tying outbound spend to pipeline this quarter?`,
          `${lead.firstName}, ${industry} leaders in ${city} are cutting cost per meeting by tightening data quality. Curious where ${company} stands.`,
          `As ${role}, ${lead.firstName}, you probably see the cost of bad contact data before anyone else at ${company}.`,
        ]
      : [
          `${lead.firstName}, saw that ${company} is growing in ${city} and thought a quick idea on prospecting in ${industry} might be useful.`,
          `Hi ${lead.firstName}, your work as ${role} at ${company} caught my eye; I had a thought on how teams like yours find new accounts.`,
          `${lead.firstName}, I've been talking with ${industry} teams around ${city} and ${company} kept coming up.`,
        ];
  return lines[index % lines.length];
}

// Demo email results: a realistic spread, shown with a "Demo data" badge in the UI.
const DEMO_EMAIL_RESULTS: [EmailStatus, number][] = [
  ["verified", 97],
  ["verified", 95],
  ["catch_all", 84],
  ["verified", 98],
  ["verified", 94],
  ["risky", 64],
  ["verified", 96],
  ["verified", 93],
];

function toLead(
  p: ApifyProfile,
  id: string,
  email: string,
  emailStatus: EmailStatus,
  confidence: number,
  mxProvider: string
): Omit<ScrapedLead, "icebreaker"> {
  const { seniority, department, intentTag } = inferSeniorityAndDepartment(p.title);
  return {
    id,
    firstName: p.firstName,
    lastName: p.lastName,
    fullName: `${p.firstName} ${p.lastName}`.trim(),
    title: p.title,
    seniority,
    department,
    company: p.company,
    domain: p.domain,
    industry: p.industry,
    companySize: p.companySize,
    location: p.location,
    linkedinUrl: p.linkedinUrl,
    email,
    emailStatus,
    confidence,
    mxProvider,
    intentScore:
      intentTag === "High Intent" ? 92 : intentTag === "Active Buying" ? 86 : intentTag === "Researching" ? 78 : 70,
    source: "api",
  };
}

// ---------------------------------------------------------------- demo mode

function demoProfiles(job: ScrapeJob): ApifyProfile[] {
  const s = job.search;
  const queryText = [job.jobName, ...(s?.jobTitles ?? []), ...(s?.locations ?? []), ...(s?.companyKeywords ?? [])]
    .join(" ")
    .toLowerCase();
  const countCap = Math.max(3, Math.min(8, job.maxLeads));

  if (/hvac|heating|plumbing/.test(queryText)) {
    return DEMO_INDUSTRY_PROFILES.hvac.slice(0, countCap).map((p) => ({
      ...p,
      linkedinUrl: "",
      email: "",
    }));
  }

  const matched = SEEDED_DIRECTORY_LEADS.filter((l) => {
    const hay = `${l.title} ${l.industry} ${l.location} ${l.company}`.toLowerCase();
    return queryText.split(/\s+/).some((tok) => tok.length > 3 && hay.includes(tok));
  });
  const pool = matched.length >= 3 ? matched : SEEDED_DIRECTORY_LEADS;
  return pool.slice(0, countCap).map((l) => ({
    firstName: l.firstName,
    lastName: l.lastName,
    title: l.title,
    company: l.company,
    domain: l.domain,
    industry: l.industry,
    location: l.location,
    companySize: l.companySize,
    linkedinUrl: l.linkedinUrl,
    email: "",
  }));
}

// ---------------------------------------------------------------- stages

async function enrichEmails(
  profiles: ApifyProfile[],
  jobKey: string,
  secrets: Secrets,
  demo: boolean
): Promise<{ leads: Omit<ScrapedLead, "icebreaker">[]; detail: string }> {
  if (demo) {
    await delay(650);
    const leads = profiles.map((p, i) => {
      const [status, confidence] = DEMO_EMAIL_RESULTS[i % DEMO_EMAIL_RESULTS.length];
      const email = p.domain ? buildCandidateEmail(p.firstName, p.lastName, p.domain) : "";
      return toLead(p, `${jobKey}-${i}`, email, status, confidence, "Demo sample");
    });
    const verified = leads.filter((l) => l.emailStatus === "verified").length;
    return {
      leads,
      detail: `${verified}/${leads.length} verified (demo mode: sample results, nothing looked up)`,
    };
  }

  let fromSearch = 0;
  let fromLookup = 0;
  let notFound = 0;
  let lookupErrors = 0;

  const leads = await mapLimit(profiles, 5, async (p, i) => {
    const id = `${jobKey}-${i}`;
    if (p.email) {
      fromSearch++;
      return toLead(p, id, p.email, "verified", 95, "Apify leads-finder");
    }
    if (secrets.anymailfinderKey) {
      let found: Awaited<ReturnType<typeof findPersonEmail>> = { email: "", status: "not_found" };
      try {
        found = await findPersonEmail(secrets.anymailfinderKey, p);
      } catch (err) {
        // Bad key, no credits or rate limited: every later lookup would fail too.
        if (err instanceof AnymailfinderFatalError) throw err;
        lookupErrors++;
        return toLead(p, id, "", "unverified", 0, "");
      }
      if (found.email) {
        fromLookup++;
        return toLead(
          p,
          id,
          found.email,
          found.status === "valid" ? "verified" : "risky",
          found.status === "valid" ? 95 : 60,
          "Anymailfinder"
        );
      }
    }
    notFound++;
    return toLead(p, id, "", "unverified", 0, "");
  });

  const parts = [`${fromSearch} from search`];
  if (secrets.anymailfinderKey) parts.push(`${fromLookup} found by Anymailfinder`);
  else parts.push("Anymailfinder skipped (no ANYMAILFINDER_API_KEY)");
  parts.push(`${notFound} without email`);
  if (lookupErrors) parts.push(`${lookupErrors} lookups errored`);
  return { leads, detail: parts.join(" · ") };
}

async function personalize(
  leads: Omit<ScrapedLead, "icebreaker">[],
  personaPrompt: string,
  config: IntegrationConfig,
  secrets: Secrets,
  demo: boolean
): Promise<{ leads: ScrapedLead[]; detail: string }> {
  const template = config.personaTemplates.find(
    (t) => t.id === personaPrompt || t.name === personaPrompt
  );

  if (demo || !secrets.anthropicKey) {
    return {
      leads: leads.map((l, i) => ({ ...l, icebreaker: templateIcebreaker(l, personaPrompt, i) })),
      detail: demo
        ? `${leads.length} template lines (demo mode)`
        : `${leads.length} template lines (no ANTHROPIC_API_KEY set)`,
    };
  }

  const client = createIcebreakerClient(secrets.anthropicKey);
  const model = config.anthropicModel || DEFAULT_ANTHROPIC_MODEL;
  const systemPrompt =
    template?.systemPrompt ||
    "Write a concise, peer-level personalized cold email opener referencing their role, company, and market.";
  let failed = 0;

  const out = await mapLimit(leads, 5, async (lead) => {
    try {
      const icebreaker = await writeIcebreaker(client, model, systemPrompt, lead);
      if (!icebreaker) failed++;
      return { ...lead, icebreaker };
    } catch (err) {
      if (isFatalAnthropicError(err)) throw err;
      failed++;
      return { ...lead, icebreaker: "" };
    }
  });

  const written = out.length - failed;
  return {
    leads: out,
    detail: `${written} lines written by ${model}${failed ? ` · ${failed} failed (left blank)` : ""}`,
  };
}

// ---------------------------------------------------------------- job runner

export async function startScrapeJobPipeline(params: {
  jobName: string;
  search: ScrapeSearch;
  maxLeads: number;
  personaPrompt: string;
}): Promise<ScrapeJob> {
  const state = await readWorkspace();
  const config = state.config!;
  const secrets = getSecrets();
  const demo = !secrets.apifyToken;
  const createdAt = Date.now();

  const job: ScrapeJob = {
    id: `job-${createdAt}`,
    jobName: params.jobName.trim(),
    search: params.search,
    maxLeads: Math.max(1, Math.min(10000, params.maxLeads || 50)),
    personaPrompt: params.personaPrompt || "Default Icebreaker",
    mode: demo ? "demo" : "live",
    status: "running",
    createdAt: new Date(createdAt).toISOString(),
    extractedCount: 0,
    verifiedCount: 0,
    personalizedCount: 0,
    instantlyExported: false,
    stages: buildInitialStages(),
    leads: [],
  };

  await upsertScrapeJob(job);

  const save = () => upsertScrapeJob({ ...job, stages: [...job.stages] });
  const advance = async (idx: number, detail: string) => {
    job.stages[idx] = { ...job.stages[idx], status: "completed", detail };
    if (job.stages[idx + 1]) job.stages[idx + 1] = { ...job.stages[idx + 1], status: "running" };
    await save();
  };

  // Runs in the background; the UI polls GET /api/scrape-jobs?id=...
  void (async () => {
    try {
      // Stage 1: search
      let profiles: ApifyProfile[];
      if (demo) {
        await delay(650);
        profiles = demoProfiles(job);
        await advance(0, `${profiles.length} sample profiles (demo mode: set APIFY_API_TOKEN for a real search)`);
      } else {
        const result = await runLeadsFinder({
          token: secrets.apifyToken,
          actorId: config.apifyActorId,
          search: params.search,
          maxLeads: job.maxLeads,
        });
        profiles = result.profiles;
        job.skippedCount = result.skipped;
        await advance(
          0,
          `${profiles.length} profiles from Apify${result.skipped ? ` · ${result.skipped} skipped (no name)` : ""}`
        );
      }
      job.extractedCount = profiles.length;

      // Stage 2: emails
      const s2 = await enrichEmails(profiles, `scrape-${createdAt}`, secrets, demo);
      job.verifiedCount = s2.leads.filter((l) => l.emailStatus === "verified").length;
      await advance(1, s2.detail);

      // Stage 3: icebreakers
      const s3 = await personalize(s2.leads, job.personaPrompt, config, secrets, demo);
      job.personalizedCount = s3.leads.filter((l) => l.icebreaker).length;
      job.leads = s3.leads;
      await advance(2, s3.detail);

      // Stage 4: output. A failed Instantly push doesn't lose the leads.
      let outputDetail = "Final CSV ready";
      if (!demo && secrets.instantlyKey && config.instantlyCampaignId) {
        try {
          const pushed = await pushLeadsToInstantly(
            secrets.instantlyKey,
            config.instantlyCampaignId,
            job.leads
          );
          job.instantlyExported = true;
          outputDetail = `Final CSV ready · ${pushed.pushed} leads added to Instantly${
            pushed.skippedNoEmail ? ` (${pushed.skippedNoEmail} without email skipped)` : ""
          }`;
        } catch (err) {
          outputDetail = `Final CSV ready · Instantly push failed: ${
            err instanceof Error ? err.message : "unknown error"
          }`;
        }
      }

      job.status = "completed";
      job.completedAt = new Date().toISOString();
      job.stages[3] = { ...job.stages[3], status: "completed", detail: outputDetail };

      const targetListId = state.lists[0]?.id || "list-linkedin";
      await saveLeadsToList(job.leads, targetListId, job.leads.length);
      await save();
    } catch (err) {
      job.status = "failed";
      job.error = err instanceof Error ? err.message : "Pipeline failed";
      const runningIdx = job.stages.findIndex((s) => s.status === "running");
      if (runningIdx >= 0) {
        job.stages[runningIdx] = { ...job.stages[runningIdx], status: "failed", detail: job.error };
      }
      await save();
    }
  })();

  return job;
}
