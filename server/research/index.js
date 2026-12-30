export async function searchDocs(issue) {
  const { title } = issue;

  return {
    links: [
      {
        title: "GitHub Documentation",
        url: "https://docs.github.com/",
        snippet: `Documentation to help investigate: ${title || "software issue"}`
      }
    ],
    simulated: true
  };
}

export async function checkEnvironment(issue) {
  const environment = issue.environment || {};
  const mismatches = [];

  const expectedNodeVersion = "20";

  if (environment.node) {
    const reportedNodeVersion = String(environment.node).replace(/^v/, "");

    if (reportedNodeVersion.split(".")[0] !== expectedNodeVersion) {
      mismatches.push({
        field: "node",
        expected: expectedNodeVersion,
        reported: String(environment.node)
      });
    }
  }

  return {
    mismatches,
    simulated: true
  };
}