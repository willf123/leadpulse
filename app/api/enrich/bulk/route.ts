import { NextRequest, NextResponse } from "next/server";
import { saveLeadsToList } from "@/lib/store";
import { BulkEnrichRowInput, Lead } from "@/lib/types";
import { verifyAndEnrichRow } from "@/lib/verifier";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rows = Array.isArray(body?.rows) ? (body.rows as BulkEnrichRowInput[]) : [];
    const saveToListId = body?.saveToListId as string | undefined;

    if (rows.length === 0) {
      return NextResponse.json({ error: "No rows provided for enrichment" }, { status: 400 });
    }

    const capped = rows.slice(0, 250);
    const results = await Promise.all(
      capped.map((row, index) => verifyAndEnrichRow(row, index))
    );

    const verifiedCount = results.filter((r) => r.status === "verified").length;

    let workspaceState = null;
    if (saveToListId) {
      const leadsToSave: Lead[] = results
        .filter((r) => r.status !== "invalid")
        .map((r, idx) => {
          const parts = r.resolvedName.split(/\s+/);
          return {
            id: `ld-bulk-${Date.now()}-${idx}`,
            firstName: parts[0] || "Alex",
            lastName: parts.slice(1).join(" ") || "Morgan",
            fullName: r.resolvedName,
            title: r.title || "Decision Maker",
            seniority: r.seniority,
            department: r.department,
            company: r.company || r.domain,
            domain: r.domain,
            industry: "B2B SaaS",
            companySize: "51-200",
            location: "United States",
            linkedinUrl: `https://linkedin.com/search/results/people/?keywords=${encodeURIComponent(
              r.resolvedName
            )}`,
            email: r.email,
            emailStatus: r.status,
            confidence: r.confidence,
            mxProvider: r.mxProvider,
            intentScore: r.intentTag === "High Intent" ? 91 : 78,
            source: "bulk_csv",
          };
        });

      const saved = await saveLeadsToList(leadsToSave, saveToListId, results.length);
      workspaceState = saved.state;
    }

    return NextResponse.json({
      processed: results.length,
      verifiedCount,
      accuracyRate: Math.round((verifiedCount / Math.max(1, results.length)) * 100),
      results,
      workspaceState,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Bulk enrichment failed" },
      { status: 500 }
    );
  }
}
