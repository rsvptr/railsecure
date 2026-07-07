export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function formatTimestamp(value: string | null | undefined) {
  if (!value) {
    return "Not available";
  }

  try {
    return new Intl.DateTimeFormat("en-IE", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Europe/Dublin",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function severityTone(severity: string | null | undefined) {
  switch ((severity ?? "").toUpperCase()) {
    case "CRITICAL":
      return "border-red/50 bg-red/15 text-red";
    case "HIGH":
      return "border-amber/50 bg-amber/12 text-amber";
    case "MEDIUM":
      return "border-amber/25 bg-amber/6 text-ink-soft";
    case "LOW":
      return "border-signal/40 bg-signal/10 text-signal-bright";
    default:
      return "border-line bg-panel-raised text-ink-faint";
  }
}

export function describeVectorContext(vector: string | null | undefined) {
  if (!vector) {
    return "No attack-vector details were published in the visible NVD data.";
  }

  const attackVector = vector.match(/AV:([NALP])/i)?.[1]?.toUpperCase();
  const attackComplexity = vector.match(/AC:([LH])/i)?.[1]?.toUpperCase();
  const privileges = vector.match(/PR:([NLH])/i)?.[1]?.toUpperCase();
  const userInteraction = vector.match(/UI:([NRP])/i)?.[1]?.toUpperCase();

  const parts: string[] = [];

  parts.push(
    attackVector === "N"
      ? "Network-reachable"
      : attackVector === "A"
        ? "adjacent-network"
        : attackVector === "L"
          ? "local-access"
          : attackVector === "P"
            ? "physical-access"
            : "attack path unclear",
  );

  parts.push(
    attackComplexity === "L" ? "low complexity" : attackComplexity === "H" ? "higher complexity" : "unknown complexity",
  );

  parts.push(
    privileges === "N"
      ? "no prior privileges"
      : privileges === "L"
        ? "low privileges needed"
        : privileges === "H"
          ? "high privileges needed"
          : "privilege requirements unclear",
  );

  parts.push(
    userInteraction === "N"
      ? "no user interaction"
      : userInteraction === "R" || userInteraction === "P"
        ? "user interaction required"
        : "user interaction unclear",
  );

  return `${parts[0]}, ${parts[1]}, ${parts[2]}, ${parts[3]}.`;
}
