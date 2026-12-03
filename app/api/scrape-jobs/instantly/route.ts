import { NextRequest, NextResponse } from "next/server";
import { getSecrets } from "@/lib/env";
import { pushLeadsToInstantly } from "@/lib/integrations/instantly";
import { readWorkspace, upsertScrapeJob } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const { jobId } = (await req.json()) as { jobId: string };
    const state = await readWorkspace();
    const job = (state.scrapeJobs ?? []).find((j) => j.id === jobId);

    if (!job) {
      return NextResponse.json({ error: "Scrape job not found" }, { status: 404 });
    }
    if (job.mode === "demo") {
      return NextResponse.json(
        { error: "Demo jobs contain sample people and can't be sent to Instantly" },
        { status: 400 }
      );
    }

    const { instantlyKey } = getSecrets();
    const campaignId = state.config?.instantlyCampaignId;
    if (!instantlyKey || !campaignId) {
      return NextResponse.json(
        {
          error: !instantlyKey
            ? "Set INSTANTLY_API_KEY in .env and restart the server"
            : "Set an Instantly campaign ID in Configuration",
        },
        { status: 400 }
      );
    }

    const result = await pushLeadsToInstantly(instantlyKey, campaignId, job.leads);
    const updated = { ...job, instantlyExported: true };
    await upsertScrapeJob(updated);

    return NextResponse.json({
      ok: true,
      exportedCount: result.pushed,
      skippedNoEmail: result.skippedNoEmail,
      job: updated,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to export to Instantly" },
      { status: 502 }
    );
  }
}
