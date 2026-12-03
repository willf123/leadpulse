import { NextRequest, NextResponse } from "next/server";
import { guardPublicApi } from "@/lib/api-auth";
import { cleanDomain, lookupMx } from "@/lib/verifier";
import { SEEDED_DIRECTORY_LEADS } from "@/lib/seed-data";

export async function GET(req: NextRequest) {
  const guard = guardPublicApi(req);
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(req.url);
  const domain = cleanDomain(searchParams.get("domain") || "");
  if (!domain || !domain.includes(".")) {
    return NextResponse.json(
      { error: "Query parameter `domain` is required" },
      { status: 400, headers: guard.headers }
    );
  }

  // Firmographics come only from records we hold; unknown fields are null, not guessed.
  const contacts = SEEDED_DIRECTORY_LEADS.filter((l) => l.domain === domain);
  const match = contacts[0];
  const mx = await lookupMx(domain);

  return NextResponse.json(
    {
      ok: true,
      data: {
        domain,
        company_name: match?.company ?? null,
        industry: match?.industry ?? null,
        employee_range: match?.companySize ?? null,
        headquarters: match?.location ?? null,
        mail_infrastructure: mx.checkedLive ? mx.mxProvider : null,
        mx_verified: mx.checkedLive ? mx.mxValid : null,
        known_contacts_count: contacts.length,
      },
    },
    { headers: guard.headers }
  );
}
