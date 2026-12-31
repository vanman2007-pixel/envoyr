import * as mock from "./mockNebius.js";
import * as real from "./realNebius.js";

// Mock is the default; set USE_MOCK_NEBIUS=false to use real Nebius.
export async function analyzeBug(issue) {
  const provider = process.env.USE_MOCK_NEBIUS === "false" ? real : mock;
  return provider.analyzeIssue(issue);
}

export { analyzeBug as analyzeIssue };
