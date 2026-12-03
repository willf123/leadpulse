import fs from "node:fs/promises";
import path from "node:path";
import {
  INITIAL_CONFIG,
  INITIAL_SCRAPE_JOBS,
  INITIAL_WORKSPACE_STATE,
  SEEDED_DIRECTORY_LEADS,
} from "./seed-data";
import { IntegrationConfig, Lead, LeadList, ScrapeJob, WorkspaceState } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "workspace.json");

let memoryFallback: WorkspaceState | null = null;

const LEGACY_SECRET_FIELDS = ["apifyToken", "anymailfinderKey", "anthropicKey", "instantlyKey"];
const LEGACY_ACTOR_IDS = new Set(["curious_coder~linkedin-sales-navigator-search-scraper"]);

/**
 * Keeps only non-secret settings. Older versions stored API keys in this file;
 * they are dropped here so the next write removes them from disk.
 */
function sanitizeConfig(raw: unknown): IntegrationConfig {
  const c = { ...(raw as Record<string, unknown>) };
  for (const f of LEGACY_SECRET_FIELDS) delete c[f];
  const config: IntegrationConfig = {
    apifyActorId:
      typeof c.apifyActorId === "string" && c.apifyActorId && !LEGACY_ACTOR_IDS.has(c.apifyActorId)
        ? c.apifyActorId
        : INITIAL_CONFIG.apifyActorId,
    anthropicModel:
      typeof c.anthropicModel === "string" && c.anthropicModel && !c.anthropicModel.startsWith("claude-3")
        ? c.anthropicModel
        : INITIAL_CONFIG.anthropicModel,
    instantlyCampaignId: typeof c.instantlyCampaignId === "string" ? c.instantlyCampaignId : "",
    personaTemplates: Array.isArray(c.personaTemplates)
      ? (c.personaTemplates as IntegrationConfig["personaTemplates"])
      : structuredClone(INITIAL_CONFIG.personaTemplates),
  };
  return config;
}

function hydrateDefaults(state: WorkspaceState): WorkspaceState {
  // `integrations` is computed per request and must never be persisted.
  const { integrations: _ignored, ...rest } = state;
  void _ignored;
  return {
    ...rest,
    scrapeJobs: state.scrapeJobs ?? structuredClone(INITIAL_SCRAPE_JOBS),
    config: sanitizeConfig(state.config ?? INITIAL_CONFIG),
  };
}

export async function readWorkspace(): Promise<WorkspaceState> {
  if (memoryFallback) {
    return hydrateDefaults(memoryFallback);
  }
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    const parsed = hydrateDefaults(JSON.parse(raw) as WorkspaceState);
    memoryFallback = parsed;
    return parsed;
  } catch {
    const fresh = structuredClone(INITIAL_WORKSPACE_STATE);
    await writeWorkspace(fresh);
    return fresh;
  }
}

export async function writeWorkspace(state: WorkspaceState): Promise<WorkspaceState> {
  const hydrated = hydrateDefaults(state);
  memoryFallback = hydrated;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(hydrated, null, 2), "utf-8");
  } catch {
    // Keep memoryFallback if filesystem write isn't permitted
  }
  return hydrated;
}

export async function saveLeadsToList(
  leads: Lead[],
  listId: string,
  creditCost = 0
): Promise<{ state: WorkspaceState; list: LeadList }> {
  const state = await readWorkspace();

  const existingById = new Map(state.savedLeads.map((l) => [l.id, l]));
  for (const lead of leads) {
    existingById.set(lead.id, {
      ...lead,
      enrichedAt: lead.enrichedAt || new Date().toISOString(),
    });
  }
  state.savedLeads = Array.from(existingById.values());

  let targetList = state.lists.find((l) => l.id === listId);
  if (!targetList) {
    targetList = {
      id: listId || `list-${Date.now()}`,
      name: "LinkedIn Leads",
      description: "Saved enriched contacts",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      leadIds: [],
    };
    state.lists.unshift(targetList);
  }

  const mergedIds = new Set(targetList.leadIds);
  for (const lead of leads) {
    mergedIds.add(lead.id);
  }
  targetList.leadIds = Array.from(mergedIds);
  targetList.updatedAt = new Date().toISOString();

  if (creditCost > 0) {
    state.creditsUsed = Math.min(state.creditsLimit, state.creditsUsed + creditCost);
    state.dataTransferMb = Math.min(
      state.dataTransferLimitMb,
      Number((state.dataTransferMb + creditCost * 0.25).toFixed(1))
    );
  }

  await writeWorkspace(state);
  return { state, list: targetList };
}

export async function upsertScrapeJob(job: ScrapeJob): Promise<ScrapeJob> {
  const state = await readWorkspace();
  const jobs = state.scrapeJobs ?? [];
  const idx = jobs.findIndex((j) => j.id === job.id);
  if (idx >= 0) {
    jobs[idx] = job;
  } else {
    jobs.unshift(job);
  }
  state.scrapeJobs = jobs;
  await writeWorkspace(state);
  return job;
}

export async function updateIntegrationConfig(
  patch: Partial<IntegrationConfig>
): Promise<IntegrationConfig> {
  const state = await readWorkspace();
  const nextConfig = sanitizeConfig({ ...(state.config ?? INITIAL_CONFIG), ...patch });
  state.config = nextConfig;
  await writeWorkspace(state);
  return nextConfig;
}

export function getAllKnownLeads(state: WorkspaceState): Lead[] {
  const map = new Map<string, Lead>();
  for (const l of SEEDED_DIRECTORY_LEADS) map.set(l.id, l);
  for (const l of state.savedLeads) map.set(l.id, l);
  return Array.from(map.values());
}
