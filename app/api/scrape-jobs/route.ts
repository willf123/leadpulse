import { NextRequest, NextResponse } from "next/server";
import { startScrapeJobPipeline } from "@/lib/scrape-pipeline";
import { readWorkspace } from "@/lib/store";

/** Accepts an array or a comma/newline separated string. */
function toList(value: unknown): string[] {
  const raw = Array.isArray(value) ? value : String(value ?? "").split(/[,\n]/);
  return raw.map((v) => String(v).trim()).filter(Boolean).slice(0, 25);
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const state = await readWorkspace();
  const jobs = state.scrapeJobs ?? [];

  if (id) {
    const job = jobs.find((j) => j.id === id);
    if (!job) {
      return NextResponse.json({ error: "Scrape job not found" }, { status: 404 });
    }
    return NextResponse.json({ job });
  }

  return NextResponse.json({ jobs });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const jobName = String(body?.jobName || "").trim();
    const jobTitles = toList(body?.jobTitles);
    const locations = toList(body?.locations);
    const companyKeywords = toList(body?.companyKeywords);
    const requireVerifiedEmail = body?.requireVerifiedEmail !== false;
    const maxLeads = Number(body?.maxLeads || 50);
    const personaPrompt = String(body?.personaPrompt || "Default Icebreaker").trim();

    if (!jobName || jobTitles.length === 0) {
      return NextResponse.json(
        { error: "A job name and at least one job title are required" },
        { status: 400 }
      );
    }
    if (!Number.isFinite(maxLeads) || maxLeads < 1) {
      return NextResponse.json({ error: "Max leads must be at least 1" }, { status: 400 });
    }

    const job = await startScrapeJobPipeline({
      jobName,
      search: { jobTitles, locations, companyKeywords, requireVerifiedEmail },
      maxLeads,
      personaPrompt,
    });

    return NextResponse.json({ job });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to start scrape job" },
      { status: 500 }
    );
  }
}
