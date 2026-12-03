import dns from "node:dns/promises";
import { BulkEnrichRowInput, BulkEnrichResult, EmailStatus, SeniorityLevel } from "./types";

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "10minutemail.com",
  "guerrillamail.com",
  "yopmail.com",
]);

const ROLE_PREFIXES = new Set([
  "info",
  "support",
  "hello",
  "contact",
  "admin",
  "sales",
  "billing",
  "noreply",
]);

export function cleanDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .replace(/[^a-z0-9.-]/g, "");
}

export function inferSeniorityAndDepartment(title = ""): {
  seniority: SeniorityLevel;
  department: string;
  intentTag: BulkEnrichResult["intentTag"];
} {
  const t = title.toLowerCase();
  let seniority: SeniorityLevel = "Senior";
  if (/\b(ceo|cro|cmo|coo|cto|cfo|chief|founder|co-founder)\b/.test(t)) {
    seniority = "C-Suite";
  } else if (/\bowner\b/.test(t)) {
    seniority = "Owner";
  } else if (/\b(vp|vice president|svp|evp)\b/.test(t)) {
    seniority = "VP";
  } else if (/\b(director|head of)\b/.test(t)) {
    seniority = "Director";
  } else if (/\b(manager|lead|bdm)\b/.test(t)) {
    seniority = "Manager";
  }

  let department = "Operations";
  if (/\b(sales|revenue|sdr|bdr|bdm|account|territory)\b/.test(t)) {
    department = "Sales";
  } else if (/\b(marketing|growth|demand|brand)\b/.test(t)) {
    department = "Marketing";
  } else if (/\b(revops|revenue operations)\b/.test(t)) {
    department = "RevOps";
  } else if (/\b(founder|ceo|cro|coo|owner|executive)\b/.test(t)) {
    department = "Executive";
  } else if (/\b(partner|alliance)\b/.test(t)) {
    department = "Partnerships";
  }

  const intentTag: BulkEnrichResult["intentTag"] =
    seniority === "VP" || seniority === "C-Suite"
      ? "High Intent"
      : department === "Sales" || department === "RevOps"
        ? "Active Buying"
        : seniority === "Director"
          ? "Researching"
          : "Standard";

  return { seniority, department, intentTag };
}

export function splitName(row: BulkEnrichRowInput): {
  firstName: string;
  lastName: string;
  fullName: string;
} {
  if (row.firstName && row.lastName) {
    const first = row.firstName.trim();
    const last = row.lastName.trim();
    return { firstName: first, lastName: last, fullName: `${first} ${last}` };
  }
  const full = (row.fullName || row.firstName || "").trim();
  const parts = full.split(/\s+/).filter(Boolean);
  const first = parts[0] || "";
  const last = row.lastName?.trim() || parts.slice(1).join(" ");
  return { firstName: first, lastName: last, fullName: [first, last].filter(Boolean).join(" ") };
}

export function buildCandidateEmail(
  firstName: string,
  lastName: string,
  domain: string
): string {
  const f = firstName.toLowerCase().replace(/[^a-z0-9]/g, "");
  const l = lastName.toLowerCase().replace(/[^a-z0-9]/g, "");
  // Deterministic pattern selector per domain for consistent realistic patterns
  const hash = domain.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const mode = hash % 4;
  if (!l) return `${f}@${domain}`;
  if (mode === 0) return `${f}.${l}@${domain}`;
  if (mode === 1) return `${f[0]}.${l}@${domain}`;
  if (mode === 2) return `${f[0]}${l}@${domain}`;
  return `${f}@${domain}`;
}

export async function lookupMx(domain: string): Promise<{
  mxValid: boolean;
  mxProvider: string;
  checkedLive: boolean;
}> {
  if (!domain || !domain.includes(".")) {
    return { mxValid: false, mxProvider: "Invalid Domain", checkedLive: false };
  }
  try {
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("DNS timeout")), 1400)
    );
    const records = await Promise.race([dns.resolveMx(domain), timeout]);
    if (Array.isArray(records) && records.length > 0) {
      const sorted = [...records].sort((a, b) => a.priority - b.priority);
      const exchange = sorted[0].exchange.toLowerCase();
      let mxProvider = sorted[0].exchange;
      if (exchange.includes("google") || exchange.includes("aspmx")) {
        mxProvider = "Google Workspace";
      } else if (exchange.includes("outlook") || exchange.includes("protection.outlook")) {
        mxProvider = "Microsoft 365";
      } else if (exchange.includes("mimecast")) {
        mxProvider = "Mimecast";
      } else if (exchange.includes("pphosted")) {
        mxProvider = "Proofpoint";
      }
      return { mxValid: true, mxProvider, checkedLive: true };
    }
    return { mxValid: false, mxProvider: "No MX Record", checkedLive: true };
  } catch {
    // DNS unreachable or timed out: report that, rather than assuming the domain is fine.
    return { mxValid: false, mxProvider: "DNS lookup failed", checkedLive: false };
  }
}

export async function verifyAndEnrichRow(
  row: BulkEnrichRowInput,
  index: number
): Promise<BulkEnrichResult> {
  const domain = cleanDomain(row.domain);
  const { firstName, lastName, fullName } = splitName(row);
  const { seniority, department, intentTag } = inferSeniorityAndDepartment(
    row.title || ""
  );

  if (!firstName) {
    return {
      ...row,
      id: `bulk-${Date.now()}-${index}`,
      domain,
      resolvedName: "",
      email: "",
      status: "invalid",
      confidence: 0,
      seniority,
      department,
      intentTag,
      mxValid: false,
      mxProvider: "",
      reason: "Missing contact name",
    };
  }

  const validDomain = Boolean(domain && domain.includes(".") && !DISPOSABLE_DOMAINS.has(domain));
  const email = validDomain ? buildCandidateEmail(firstName, lastName, domain) : "";
  const localPart = email.split("@")[0] || "";

  if (!validDomain) {
    return {
      ...row,
      id: `bulk-${Date.now()}-${index}`,
      domain,
      resolvedName: fullName,
      email,
      status: "invalid",
      confidence: 12,
      seniority,
      department,
      intentTag,
      mxValid: false,
      mxProvider: DISPOSABLE_DOMAINS.has(domain) ? "Disposable Domain" : "Invalid Domain",
      reason: DISPOSABLE_DOMAINS.has(domain)
        ? "Disposable mail server blocked"
        : "Malformed or missing domain",
    };
  }

  const mx = await lookupMx(domain);
  // The address is a guess from a common name pattern. An MX record shows the
  // domain accepts mail, not that this mailbox exists, so it is never "verified".
  let status: EmailStatus = "unverified";
  let confidence = 50;
  let reason = `Guessed from name pattern; domain accepts mail (${mx.mxProvider}), mailbox not checked`;

  if (!mx.checkedLive) {
    status = "unverified";
    confidence = 0;
    reason = "Guessed from name pattern; DNS lookup failed so the domain wasn't checked";
  } else if (!mx.mxValid) {
    status = "invalid";
    confidence = 18;
    reason = "No active MX records found for domain";
  } else if (ROLE_PREFIXES.has(localPart)) {
    status = "risky";
    confidence = 30;
    reason = "Role-based mailbox detected";
  } else if (mx.mxProvider.includes("Mimecast") || domain.endsWith(".dev")) {
    status = "catch_all";
    confidence = 40;
    reason = "Guessed from name pattern; domain may accept all addresses (catch-all)";
  }

  return {
    ...row,
    id: `bulk-${Date.now()}-${index}`,
    domain,
    resolvedName: fullName,
    email,
    status,
    confidence,
    seniority,
    department,
    intentTag,
    mxValid: mx.mxValid,
    mxProvider: mx.mxProvider,
    reason,
  };
}
