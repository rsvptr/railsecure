import { severityTone } from "@/lib/utils";

export type CveFilters = {
  days?: number;
  limit?: number;
  query?: string;
  severity?: string;
  kevOnly?: boolean;
};

export type CveItem = {
  id: string;
  summary: string;
  published: string;
  lastModified: string;
  severity: string | null;
  score: number | null;
  vector: string | null;
  hasKev: boolean;
  weakness: string | null;
  tone: string;
  nvdUrl: string;
};

export type CveResponse = {
  fetchedAt: string;
  totalResults: number;
  items: CveItem[];
  summary: {
    critical: number;
    high: number;
    kev: number;
  };
};

type NvdDescription = {
  lang?: string;
  value?: string;
};

type NvdCvssData = {
  baseScore?: number;
  baseSeverity?: string;
  vectorString?: string;
};

type NvdMetric = {
  cvssData?: NvdCvssData;
};

type NvdWeakness = {
  description?: NvdDescription[];
};

type NvdCve = {
  id?: string;
  descriptions?: NvdDescription[];
  weaknesses?: NvdWeakness[];
  metrics?: Record<string, unknown>;
  published?: string;
  lastModified?: string;
  cisaExploitAdd?: string;
};

type NvdEntry = {
  cve?: NvdCve;
};

type NvdPayload = {
  totalResults?: number;
  vulnerabilities?: NvdEntry[];
};

function clampNumber(value: number | undefined, fallback: number, min: number, max: number) {
  const candidate = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return Math.min(Math.max(candidate, min), max);
}

function getCvss(metrics: Record<string, unknown>) {
  const containers = [
    (metrics.cvssMetricV40 as NvdMetric[] | undefined) ?? [],
    (metrics.cvssMetricV31 as NvdMetric[] | undefined) ?? [],
    (metrics.cvssMetricV30 as NvdMetric[] | undefined) ?? [],
  ];

  for (const collection of containers) {
    const first = collection?.[0];
    const data = first?.cvssData;
    if (typeof data?.baseScore === "number") {
      return {
        score: data.baseScore as number,
        severity: (data.baseSeverity as string | undefined) ?? null,
        vector: (data.vectorString as string | undefined) ?? null,
      };
    }
  }

  return { score: null, severity: null, vector: null };
}

function getSummary(cve: NvdCve) {
  const descriptions = cve.descriptions ?? [];
  return descriptions.find((entry) => entry.lang === "en")?.value ?? "No English summary available.";
}

function getWeakness(cve: NvdCve) {
  const weaknesses = cve.weaknesses ?? [];
  for (const weakness of weaknesses) {
    const description = weakness.description ?? [];
    const english = description.find((entry) => entry.lang === "en");
    if (english?.value) {
      return english.value;
    }
  }
  return null;
}

export async function fetchCves(filters: CveFilters = {}): Promise<CveResponse> {
  const days = clampNumber(filters.days, 30, 1, 120);
  const limit = clampNumber(filters.limit, 12, 1, 24);
  const query = filters.query?.trim().slice(0, 120) ?? "";
  const severity = new Set(["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"]).has(
    (filters.severity ?? "ALL").toUpperCase(),
  )
    ? (filters.severity ?? "ALL").toUpperCase()
    : "ALL";
  const end = new Date();
  const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    pubStartDate: start.toISOString(),
    pubEndDate: end.toISOString(),
    resultsPerPage: String(Math.min(limit * 3, 60)),
  });

  if (query) {
    params.set("keywordSearch", query);
  }

  if (severity !== "ALL") {
    params.set("cvssV3Severity", severity);
  }

  // noRejected and hasKev are value-less flags per the NVD CVE API 2.0 spec.
  const flags = ["noRejected", ...(filters.kevOnly ? ["hasKev"] : [])];
  const queryString = `${params.toString()}&${flags.join("&")}`;

  const headers: HeadersInit = {};
  if (process.env.NVD_API_KEY) {
    headers.apiKey = process.env.NVD_API_KEY;
  }

  const response = await fetch(
    `https://services.nvd.nist.gov/rest/json/cves/2.0?${queryString}`,
    {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    },
  );

  if (!response.ok) {
    throw new Error(`NVD request failed with ${response.status}.`);
  }

  const data = (await response.json()) as NvdPayload;
  const items: CveItem[] = (data.vulnerabilities ?? [])
    .map((entry) => {
      const cve = entry.cve ?? {};
      const { score, severity, vector } = getCvss(cve.metrics ?? {});
      const hasKev = Boolean(cve.cisaExploitAdd);

      return {
        id: cve.id ?? "Unknown CVE",
        summary: getSummary(cve),
        published: cve.published ?? "",
        lastModified: cve.lastModified ?? "",
        severity,
        score,
        vector,
        hasKev,
        weakness: getWeakness(cve),
        tone: severityTone(severity),
        nvdUrl: `https://nvd.nist.gov/vuln/detail/${cve.id ?? "Unknown"}`,
      };
    })
    .sort((left, right) => right.published.localeCompare(left.published))
    .slice(0, limit);

  return {
    fetchedAt: new Date().toISOString(),
    totalResults: data.totalResults ?? items.length,
    items,
    summary: {
      critical: items.filter((item) => item.severity === "CRITICAL").length,
      high: items.filter((item) => item.severity === "HIGH").length,
      kev: items.filter((item) => item.hasKev).length,
    },
  };
}
