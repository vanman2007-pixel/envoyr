
const STOP_WORDS = new Set([
  "the", "and", "for", "with", "from", "this", "that",
  "when", "what", "where", "into", "have", "does",
  "not", "but", "are", "was", "is", "bug", "issue",
  "error", "problem", "please", "using", "after"
]);

// 1. Extract keywords from the issue
function getKeywords(issue) {
  const text = [
    issue.title || "",
    issue.description || ""
  ].join(" ");

  return [...new Set(
    text.toLowerCase()
      .replace(/[^a-z0-9_\s-]/g, " ")
      .split(/\s+/)
      .filter(word =>
        word.length >= 3 && !STOP_WORDS.has(word)
      )
  )];
}

// 2. Extract repository owner and name
function getRepoDetails(repoUrl) {
  const url = new URL(repoUrl);

  if (!["github.com", "www.github.com"].includes(url.hostname)) {
    throw new Error("Only GitHub repositories are supported.");
  }

  const parts = url.pathname.split("/").filter(Boolean);

  if (parts.length < 2) {
    throw new Error("Invalid GitHub repository URL.");
  }

  return {
    owner: parts[0],
    repo: parts[1].replace(/\.git$/, "")
  };
}

// 3. Get the repository's default branch
async function getDefaultBranch(owner, repo) {
  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}`,
    { headers: { Accept: "application/vnd.github+json" } }
  );

  if (!response.ok) {
    throw new Error("Could not access GitHub repository.");
  }

  const data = await response.json();
  return data.default_branch;
}

// 4. Retrieve repository file paths
async function getRepositoryFiles(owner, repo, branch) {
  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    { headers: { Accept: "application/vnd.github+json" } }
  );

  if (!response.ok) {
    throw new Error("Could not retrieve repository files.");
  }

  const data = await response.json();

  if (data.truncated) {
    throw new Error("Repository file list is too large to inspect.");
  }

  return data.tree.filter(file => file.type === "blob");
}

// 5. Find potentially relevant files
function rankFiles(files, keywords) {
  return files
    .map(file => {
      const path = file.path.toLowerCase();

      const matchedKeywords = keywords.filter(keyword =>
        path.includes(keyword)
      );

      return {
        path: file.path,
        score: matchedKeywords.length,
        matchedKeywords
      };
    })
    .filter(file => file.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

// 6. Main function used by ENVOYR
export async function mapCode(issue) {
  if (!issue || !issue.repoUrl) {
    return { files: [] };
  }

  const { owner, repo } = getRepoDetails(issue.repoUrl);

  const branch = await getDefaultBranch(owner, repo);

  const repositoryFiles = await getRepositoryFiles(
    owner,
    repo,
    branch
  );

  const keywords = getKeywords(issue);

  const relevantFiles = rankFiles(repositoryFiles, keywords);

  const files = relevantFiles.map(file => ({
    path: file.path,
    url: `https://github.com/${owner}/${repo}/blob/${encodeURIComponent(branch)}/${file.path.split("/").map(encodeURIComponent).join("/")}`,
    reason: `Potentially relevant because its path matches issue keywords: ${file.matchedKeywords.join(", ")}.`
  }));

  return { files };
}
