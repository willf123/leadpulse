import { NextRequest, NextResponse } from "next/server";
import { guardPublicApi } from "@/lib/api-auth";
import { verifyAndEnrichRow } from "@/lib/verifier";

export async function GET(req: NextRequest) {
  const guard = guardPublicApi(req);
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(req.url);
  const firstName = searchParams.get("firstName") || "";
  const lastName = searchParams.get("lastName") || "";
  const fullName = searchParams.get("fullName") || "";
  const domain = searchParams.get("domain") || "";
  const title = searchParams.get("title") || "";

  if (!domain) {
    return NextResponse.json(
      { error: "Query parameter `domain` is required" },
      { status: 400, headers: guard.headers }
    );
  }

  const enriched = await verifyAndEnrichRow(
    { firstName, lastName, fullName, domain, title },
    0
  );

  return NextResponse.json({
    ok: true,
    api_version: "2026-01",
    data: {
      full_name: enriched.resolvedName,
      email: enriched.email,
      verification_status: enriched.status,
      confidence_score: enriched.confidence,
      mx_valid: enriched.mxValid,
      mx_provider: enriched.mxProvider,
      seniority: enriched.seniority,
      department: enriched.department,
      buyer_intent: enriched.intentTag,
      reason: enriched.reason,
    },
  }, { headers: guard.headers });
}

export async function POST(req: NextRequest) {
  const guard = guardPublicApi(req);
  if (!guard.ok) return guard.response;

  try {
    const body = await req.json();
    const { firstName, lastName, fullName, domain, title, company } = body || {};
    if (!domain) {
      return NextResponse.json(
        { error: "`domain` is required" },
        { status: 400, headers: guard.headers }
      );
    }
    const enriched = await verifyAndEnrichRow(
      { firstName, lastName, fullName, domain, title, company },
      0
    );
    return NextResponse.json({
      ok: true,
      api_version: "2026-01",
      data: enriched,
    }, { headers: guard.headers });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid JSON payload" },
      { status: 400, headers: guard.headers }
    );
  }
}
