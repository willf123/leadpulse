import { NextRequest, NextResponse } from "next/server";
import { getAllKnownLeads, readWorkspace } from "@/lib/store";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const industry = (searchParams.get("industry") || "").trim().toLowerCase();
  const seniority = (searchParams.get("seniority") || "").trim().toLowerCase();
  const companySize = (searchParams.get("companySize") || "").trim();
  const location = (searchParams.get("location") || "").trim().toLowerCase();
  const status = (searchParams.get("status") || "").trim().toLowerCase();

  const state = await readWorkspace();
  const allLeads = getAllKnownLeads(state);

  const filtered = allLeads.filter((lead) => {
    if (q) {
      const haystack = [
        lead.fullName,
        lead.title,
        lead.company,
        lead.domain,
        lead.email,
        lead.industry,
        lead.location,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (industry && industry !== "all" && lead.industry.toLowerCase() !== industry) {
      return false;
    }
    if (seniority && seniority !== "all" && lead.seniority.toLowerCase() !== seniority) {
      return false;
    }
    if (companySize && companySize !== "all" && lead.companySize !== companySize) {
      return false;
    }
    if (location && location !== "all" && !lead.location.toLowerCase().includes(location)) {
      return false;
    }
    if (status && status !== "all" && lead.emailStatus.toLowerCase() !== status) {
      return false;
    }
    return true;
  });

  return NextResponse.json({
    total: filtered.length,
    leads: filtered,
  });
}
