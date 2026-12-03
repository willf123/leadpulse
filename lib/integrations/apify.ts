import "server-only";
import { CompanySize, ScrapeSearch } from "../types";

/** One person from the code_crafter/leads-finder dataset, after normalising. */
export interface ApifyProfile {
  firstName: string;
  lastName: string;
  title: string;
  company: string;
  domain: string;
  industry: string;
  location: string;
  companySize: CompanySize;
  linkedinUrl: string;
  /** Email the actor returned, if any. */
  email: string;
}

const API = "https://api.apify.com/v2";
const POLL_WAIT_SECONDS = 60;
const MAX_RUN_MS = 20 * 60 * 1000;

// Same location rules as the scrape-leads skill: US states become "texas, us".
const US_STATES = new Set([
  "alabama", "alaska", "arizona", "arkansas", "california", "colorado",
  "connecticut", "delaware", "florida", "georgia", "hawaii", "idaho",
  "illinois", "indiana", "iowa", "kansas", "kentucky", "louisiana",
  "maine", "maryland", "massachusetts", "michigan", "minnesota",
  "mississippi", "missouri", "montana", "nebraska", "nevada",
  "new hampshire", "new jersey", "new mexico", "new york",
  "north carolina", "north dakota", "ohio", "oklahoma", "oregon",
  "pennsylvania", "rhode island", "south carolina", "south dakota",
  "tennessee", "texas", "utah", "vermont", "virginia", "washington",
  "west virginia", "wisconsin", "wyoming",
]);

export function formatLocation(location: string): string {
  const loc = location.trim().toLowerCase();
  if (loc.includes(", ")) return loc;
  if (US_STATES.has(loc)) return `${loc}, us`;
  return loc;
}

/** Apify's REST API wants "user~actor"; people usually paste "user/actor". */
function actorPath(actorId: string): string {
  return encodeURIComponent(actorId.trim().replace("/", "~"));
}

async function apifyFetch<T>(token: string, url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Apify ${res.status}: ${body.slice(0, 300) || res.statusText}`);
  }
  return (await res.json()) as T;
}

interface ApifyRun {
  id: string;
  status: string;
  defaultDatasetId: string;
  statusMessage?: string;
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "";
}

function hostname(url: string): string {
  if (!url) return "";
  try {
    return new URL(url.startsWith("http") ? url : `https://${url}`).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function sizeBucket(raw: unknown): CompanySize {
  const n = typeof raw === "number" ? raw : parseInt(str(raw).replace(/[^0-9]/g, ""), 10);
  if (!Number.isFinite(n) || n <= 0) return "Unknown";
  if (n <= 10) return "1-10";
  if (n <= 50) return "11-50";
  if (n <= 200) return "51-200";
  if (n <= 500) return "201-500";
  if (n <= 1000) return "501-1000";
  return "1000+";
}

/** Returns null when the record has no usable name; the caller counts those as skipped. */
export function normaliseProfile(item: Record<string, unknown>): ApifyProfile | null {
  let firstName = str(item.first_name);
  let lastName = str(item.last_name);
  const fullName = str(item.full_name);
  if ((!firstName || !lastName) && fullName) {
    const parts = fullName.split(/\s+/);
    firstName = firstName || parts[0] || "";
    lastName = lastName || parts.slice(1).join(" ");
  }
  if (!firstName) return null;

  return {
    firstName,
    lastName,
    title: str(item.job_title) || str(item.headline),
    company: str(item.company_name),
    domain: str(item.company_domain).toLowerCase() || hostname(str(item.company_website)),
    industry: str(item.industry),
    location: [str(item.city), str(item.state), str(item.country)].filter(Boolean).join(", "),
    companySize: sizeBucket(item.company_size),
    linkedinUrl: str(item.linkedin),
    email: str(item.email).toLowerCase(),
  };
}

/**
 * Starts the actor, waits for it to finish, and returns the dataset items.
 * Throws on any API error or unsuccessful run, so the job shows the real failure.
 */
export async function runLeadsFinder(params: {
  token: string;
  actorId: string;
  search: ScrapeSearch;
  maxLeads: number;
}): Promise<{ profiles: ApifyProfile[]; skipped: number }> {
  const { token, actorId, search, maxLeads } = params;

  const input: Record<string, unknown> = {
    fetch_count: maxLeads,
    contact_job_title: search.jobTitles,
    language: "en",
  };
  if (search.locations.length) input.contact_location = search.locations.map(formatLocation);
  if (search.companyKeywords.length) input.company_keywords = search.companyKeywords;
  if (search.requireVerifiedEmail) input.email_status = ["validated"];

  const started = await apifyFetch<{ data: ApifyRun }>(
    token,
    `${API}/acts/${actorPath(actorId)}/runs`,
    { method: "POST", body: JSON.stringify(input) }
  );

  let run = started.data;
  const deadline = Date.now() + MAX_RUN_MS;
  while (run.status === "READY" || run.status === "RUNNING") {
    if (Date.now() > deadline) {
      throw new Error(`Apify run ${run.id} still running after 20 minutes`);
    }
    const polled = await apifyFetch<{ data: ApifyRun }>(
      token,
      `${API}/actor-runs/${run.id}?waitForFinish=${POLL_WAIT_SECONDS}`
    );
    run = polled.data;
  }

  if (run.status !== "SUCCEEDED") {
    throw new Error(
      `Apify run ${run.id} ended with status ${run.status}${
        run.statusMessage ? `: ${run.statusMessage}` : ""
      }`
    );
  }

  const items = await apifyFetch<Record<string, unknown>[]>(
    token,
    `${API}/datasets/${run.defaultDatasetId}/items?clean=true&format=json&limit=${maxLeads}`
  );

  const profiles: ApifyProfile[] = [];
  let skipped = 0;
  for (const item of items) {
    const p = normaliseProfile(item);
    if (p) profiles.push(p);
    else skipped++;
  }
  return { profiles, skipped };
}
