export type EmailStatus = "verified" | "catch_all" | "risky" | "invalid" | "unverified";

export type SeniorityLevel =
  | "C-Suite"
  | "VP"
  | "Director"
  | "Manager"
  | "Owner"
  | "Senior";

export type CompanySize =
  | "1-10"
  | "11-50"
  | "51-200"
  | "201-500"
  | "501-1000"
  | "1000+"
  | "Unknown";

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  title: string;
  seniority: SeniorityLevel;
  department: string;
  company: string;
  domain: string;
  industry: string;
  companySize: CompanySize;
  location: string;
  linkedinUrl: string;
  connectionDegree?: "1st" | "2nd" | "3rd";
  email: string;
  emailStatus: EmailStatus;
  confidence: number;
  mxProvider?: string;
  intentScore: number;
  enrichedAt?: string;
  source: "database" | "extension" | "bulk_csv" | "api";
}

export interface LeadList {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  leadIds: string[];
}

export interface DailyStat {
  date: string;
  operations: number; // normalized 0.1 - 1.0 or count
  enrichments: number;
  verifiedCount: number;
  isScheduledPlaceholder?: boolean;
}

export interface WorkspaceState {
  workspaceName: string;
  userName: string;
  userInitials: string;
  plan: "Starter" | "Growth" | "Scale" | "Enterprise";
  creditsUsed: number;
  creditsLimit: number;
  verificationAccuracy: number;
  dataTransferMb: number;
  dataTransferLimitMb: number;
  lists: LeadList[];
  savedLeads: Lead[];
  dailyStats: DailyStat[];
  scrapeJobs?: ScrapeJob[];
  config?: IntegrationConfig;
  /** Computed per request from the environment; never persisted. */
  integrations?: IntegrationStatus;
}

export interface BulkEnrichRowInput {
  firstName?: string;
  lastName?: string;
  fullName?: string;
  company?: string;
  domain: string;
  title?: string;
}

export interface BulkEnrichResult extends BulkEnrichRowInput {
  id: string;
  resolvedName: string;
  email: string;
  status: EmailStatus;
  confidence: number;
  seniority: SeniorityLevel;
  department: string;
  intentTag: "High Intent" | "Active Buying" | "Researching" | "Standard";
  mxValid: boolean;
  mxProvider: string;
  reason: string;
}

export type ScrapeStageStatus = "pending" | "running" | "completed" | "failed";

export interface ScrapeStage {
  step: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  provider: string;
  status: ScrapeStageStatus;
  detail?: string;
}

export interface ScrapedLead extends Lead {
  icebreaker: string;
}

/** Search filters sent to the Apify leads-finder actor. */
export interface ScrapeSearch {
  jobTitles: string[];
  locations: string[];
  companyKeywords: string[];
  requireVerifiedEmail: boolean;
}

export interface ScrapeJob {
  id: string;
  jobName: string;
  /** Present on jobs created before the switch to code_crafter/leads-finder. */
  salesNavUrl?: string;
  search?: ScrapeSearch;
  maxLeads: number;
  personaPrompt: string;
  mode: "live" | "demo";
  status: "queued" | "running" | "completed" | "failed";
  createdAt: string;
  completedAt?: string;
  extractedCount: number;
  verifiedCount: number;
  personalizedCount: number;
  instantlyExported: boolean;
  /** Profiles the actor returned that were dropped because they had no name. */
  skippedCount?: number;
  stages: ScrapeStage[];
  leads: ScrapedLead[];
  error?: string;
}

export interface PersonaTemplate {
  id: string;
  name: string;
  systemPrompt: string;
}

/**
 * Non-secret pipeline settings, stored in .data/workspace.json.
 * API keys never live here: they are read from environment variables (see lib/env.ts).
 */
export interface IntegrationConfig {
  apifyActorId: string;
  anthropicModel: string;
  instantlyCampaignId: string;
  personaTemplates: PersonaTemplate[];
}

/** Which integrations have a key in the environment. Safe to send to the browser. */
export interface IntegrationStatus {
  apify: boolean;
  anymailfinder: boolean;
  anthropic: boolean;
  instantly: boolean;
  publicApi: boolean;
}

