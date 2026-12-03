import "server-only";
import { ScrapedLead } from "../types";

const BATCH_SIZE = 1000; // Instantly's per-request limit for /leads/add

export interface InstantlyResult {
  pushed: number;
  skippedNoEmail: number;
}

/**
 * Adds leads to a campaign with POST /api/v2/leads/add.
 * Leads without an email are skipped (Instantly requires one for campaigns).
 * Throws on any non-2xx response so callers never report a sync that didn't happen.
 */
export async function pushLeadsToInstantly(
  apiKey: string,
  campaignId: string,
  leads: ScrapedLead[]
): Promise<InstantlyResult> {
  const withEmail = leads.filter((l) => l.email);
  for (let i = 0; i < withEmail.length; i += BATCH_SIZE) {
    const batch = withEmail.slice(i, i + BATCH_SIZE);
    const res = await fetch("https://api.instantly.ai/api/v2/leads/add", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        campaign_id: campaignId,
        skip_if_in_workspace: true,
        leads: batch.map((l) => ({
          email: l.email,
          first_name: l.firstName,
          last_name: l.lastName,
          company_name: l.company,
          job_title: l.title,
          website: l.domain ? `https://${l.domain}` : undefined,
          personalization: l.icebreaker || undefined,
        })),
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Instantly ${res.status}: ${text.slice(0, 300) || res.statusText}`);
    }
  }
  return { pushed: withEmail.length, skippedNoEmail: leads.length - withEmail.length };
}
