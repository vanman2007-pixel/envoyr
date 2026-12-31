const REPO = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/;

export function validateIssue(body = {}) {
  const clean = (v) => (typeof v === 'string' ? v.trim() : '');
  const issue = {
    title: clean(body.title),
    description: clean(body.description),
    repoUrl: clean(body.repoUrl),
    environment: body.environment ?? {},
  };
  const errors = [];
  if (!issue.title || issue.title.length > 200) errors.push('title is required (max 200 characters)');
  if (!issue.description || issue.description.length > 5000) errors.push('description is required (max 5000 characters)');
  if (!REPO.test(issue.repoUrl)) errors.push('repoUrl must look like https://github.com/owner/repo');
  issue.repoUrl = issue.repoUrl.replace(/\/$/, '').replace(/\.git$/, '').toLowerCase();
  return { issue, errors };
}
