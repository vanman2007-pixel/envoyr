// SIMULATED Nebius: keyword rules, not real AI. Owner: Tanvi
// First match wins, so the more specific categories come first.
const CATEGORIES = [
  ["Security", /\b(security|xss|injection|vulnerab\w*|token leak\w*|unauthori[sz]ed)\b/i],
  ["Installation and Configuration", /\b(install\w*|setup|config\w*|\.env|build fail\w*)\b/i],
  ["Database", /\b(database|mongo\w*|sql|query|duplicate key)\b/i],
  ["API", /\b(api|endpoint|request|response|status code|cors)\b/i],
  ["Compatibility", /\b(version|compatib\w*|windows|linux|macos|safari|browser)\b/i],
  ["Performance", /\b(slow\w*|lag\w*|timeout|memory|freez\w*)\b/i],
  ["Crash", /\b(crash\w*|exception|segfault)\b/i],
  ["UI/UX", /\b(button|layout|css|align\w*|screen|display)\b/i],
  ["Logic", /\b(wrong|incorrect|calculat\w*|unexpected)\b/i],
];

const CAUSES = {
  "Security": "Input validation or access checks may be missing",
  "Installation and Configuration": "A setting or dependency may be missing",
  "Database": "The connection, schema or query may be at fault",
  "API": "The request or response may not match what is expected",
  "Compatibility": "Runtime or dependency versions may differ",
  "Performance": "An expensive or repeated operation may be running",
  "Crash": "An error or empty value may be unhandled",
  "UI/UX": "A style or rendering condition may be wrong",
  "Logic": "A condition or calculation may be wrong",
  "Functional": "The feature's code path may not handle this case",
};

async function analyzeIssue(issue) {
  const text = `${issue.title || ""}. ${issue.description || ""}`;
  const match = CATEGORIES.find(([, pattern]) => pattern.test(text));
  const category = match ? match[0] : "Functional";

  let severity = "low";
  if (category === "Security" || /data loss|crash|production down/i.test(text)) severity = "high";
  else if (/cannot|can't|fail|error|broken/i.test(text)) severity = "high";
  else if (/slow|wrong|incorrect/i.test(text)) severity = "medium";

  const env = issue.reportedEnv || {};
  const missingInfo = [];
  if (!/error:|exception|stack ?trace|\blogs?\b/i.test(text)) missingInfo.push("Error logs");
  if (!env.os) missingInfo.push("Operating system");
  if (!env.runtime) missingInfo.push("Runtime version");
  if (!/steps|reproduce|when i/i.test(text)) missingInfo.push("Reproduction steps");

  return {
    simulated: true,
    category,
    severity,
    summary: issue.title || text.slice(0, 100),
    missingInfo,
    possibleCauses: [CAUSES[category]],
  };
}

export { analyzeIssue };
