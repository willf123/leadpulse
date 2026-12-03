import { BulkEnrichRowInput, Lead, ScrapedLead } from "./types";

export function parseCsvRows(text: string): BulkEnrichRowInput[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const splitLine = (line: string): string[] => {
    const out: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        out.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    out.push(current.trim());
    return out;
  };

  const headers = splitLine(lines[0]).map((h) => h.toLowerCase());
  const idxOf = (candidates: string[]) =>
    headers.findIndex((h) => candidates.some((c) => h.includes(c)));

  const firstIdx = idxOf(["first"]);
  const lastIdx = idxOf(["last"]);
  const nameIdx = idxOf(["name", "full"]);
  const domainIdx = idxOf(["domain", "website", "url"]);
  const companyIdx = idxOf(["company", "org"]);
  const titleIdx = idxOf(["title", "role", "position"]);

  return lines.slice(1).map((line) => {
    const cols = splitLine(line);
    return {
      firstName: firstIdx >= 0 ? cols[firstIdx] : undefined,
      lastName: lastIdx >= 0 ? cols[lastIdx] : undefined,
      fullName: nameIdx >= 0 ? cols[nameIdx] : undefined,
      domain:
        (domainIdx >= 0 ? cols[domainIdx] : "") ||
        (companyIdx >= 0 ? `${cols[companyIdx].toLowerCase().replace(/[^a-z0-9]/g, "")}.com` : ""),
      company: companyIdx >= 0 ? cols[companyIdx] : undefined,
      title: titleIdx >= 0 ? cols[titleIdx] : undefined,
    };
  });
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const s = String(val ?? "");
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [
    headers.map(escape).join(","),
    ...rows.map((r) => r.map(escape).join(",")),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportLeadsToCsv(leads: Lead[], filename = "leadpulse-export.csv") {
  downloadCsv(
    filename,
    [
      "Full Name",
      "Email",
      "Status",
      "Confidence",
      "Job Title",
      "Seniority",
      "Department",
      "Company",
      "Domain",
      "Industry",
      "Company Size",
      "Location",
      "MX Provider",
    ],
    leads.map((l) => [
      l.fullName,
      l.email,
      l.emailStatus,
      `${l.confidence}%`,
      l.title,
      l.seniority,
      l.department,
      l.company,
      l.domain,
      l.industry,
      l.companySize,
      l.location,
      l.mxProvider || "",
    ])
  );
}

export function exportScrapedLeadsToCsv(
  leads: ScrapedLead[],
  filename = "scrape-job-leads.csv"
) {
  downloadCsv(
    filename,
    [
      "First Name",
      "Last Name",
      "Full Name",
      "Email",
      "Verification Status",
      "Confidence",
      "Title",
      "Company",
      "Domain",
      "Industry",
      "Location",
      "AI Icebreaker",
      "LinkedIn URL",
    ],
    leads.map((l) => [
      l.firstName,
      l.lastName,
      l.fullName,
      l.email,
      l.emailStatus,
      `${l.confidence}%`,
      l.title,
      l.company,
      l.domain,
      l.industry,
      l.location,
      l.icebreaker,
      l.linkedinUrl,
    ])
  );
}
