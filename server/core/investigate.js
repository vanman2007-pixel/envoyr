import { existsSync } from 'node:fs';

// Teammates' modules. Each is optional until it is merged.
async function run(folder, fnName, issue) {
  const url = new URL(`../${folder}/index.js`, import.meta.url);
  if (!existsSync(url)) return { status: 'unavailable', data: null };
  let timer;
  try {
    const mod = await import(url.href);
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('timeout')), 15000);
    });
    const data = await Promise.race([mod[fnName](issue), timeout]);
    return { status: 'ok', data };
  } catch (err) {
    console.error(`${folder}.${fnName} failed:`, err.message);
    return { status: 'failed', data: null };
  } finally {
    clearTimeout(timer);
  }
}

export async function investigate(issue) {
  const analysis = await run('ai', 'analyzeBug', issue);
  const [code, research, environment] = await Promise.all([
    run('github', 'mapCode', issue),
    run('research', 'searchDocs', issue),
    run('research', 'checkEnvironment', issue),
  ]);
  return { analysis, code, research, environment };
}
