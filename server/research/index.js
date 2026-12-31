
export async function searchDocs(issue) {
  const query = `${issue.title} ${issue.description || ""}`;

  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query,
      search_depth: "basic",
      max_results: 5
    })
  });

  if (!response.ok) {
    throw new Error(`Tavily search failed: ${response.status}`);
  }

  const data = await response.json();

  return {
    links: (data.results || []).map(result => ({
      title: result.title,
      url: result.url,
      snippet: result.content
    })),
    simulated: false
  };
}

export async function checkEnvironment(issue) {
  const environment = issue?.environment || {};
  const mismatches = [];

  const expectedNodeVersion = "20";

  if (environment.node?.trim()) {
    const reportedNodeVersion = String(environment.node)
      .trim()
      .replace(/^v/i, "");

    const majorVersion = reportedNodeVersion.match(/^(\d+)/)?.[1];

    if (majorVersion && majorVersion !== expectedNodeVersion) {
      mismatches.push({
        field: "node",
        expected: "20.x",
        reported: environment.node
      });
    }
  }

  return {
    mismatches,
    simulated: true
  };
}