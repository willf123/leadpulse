import { NextRequest, NextResponse } from "next/server";
import { getIntegrationStatus } from "@/lib/env";
import { readWorkspace, updateIntegrationConfig } from "@/lib/store";
import { IntegrationConfig } from "@/lib/types";

// API keys are read from the environment only; this route never accepts or returns them.
export async function GET() {
  const state = await readWorkspace();
  return NextResponse.json({ config: state.config, integrations: getIntegrationStatus() });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<IntegrationConfig>;
    const patch: Partial<IntegrationConfig> = {};
    if (typeof body.apifyActorId === "string") patch.apifyActorId = body.apifyActorId.trim();
    if (typeof body.anthropicModel === "string") patch.anthropicModel = body.anthropicModel.trim();
    if (typeof body.instantlyCampaignId === "string")
      patch.instantlyCampaignId = body.instantlyCampaignId.trim();
    if (Array.isArray(body.personaTemplates)) patch.personaTemplates = body.personaTemplates;

    const config = await updateIntegrationConfig(patch);
    return NextResponse.json({ ok: true, config, integrations: getIntegrationStatus() });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save configuration" },
      { status: 500 }
    );
  }
}
