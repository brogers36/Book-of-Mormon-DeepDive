#!/usr/bin/env node
/* Report the weekly source-check result in one GitHub issue and in the job
   summary. Called by .github/workflows/source-check.yml after the checks.

   - When a check fails: create an open issue titled "Weekly source check
     failed", or add a comment to the open issue if it already exists.
   - When both checks pass: comment and close the open issue if one exists.
   - Exit with code 1 when a check failed, so the workflow run is still red.

   Environment (set by the workflow):
   SOURCES_OUTCOME, VERSES_OUTCOME, GITHUB_TOKEN, GITHUB_REPOSITORY,
   GITHUB_RUN_ID, GITHUB_SERVER_URL, GITHUB_STEP_SUMMARY (optional). */
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export const ISSUE_TITLE = 'Weekly source check failed';
const CHECK_NAMES = {
  sources: 'Context note quotes and links (tools/check-sources.mjs)',
  verses: 'Every verse against the official text (tools/check-verses.mjs)'
};

/* What the workflow outcomes mean. Empty/unknown means the step did not run. */
export function checkOutcomes(env = process.env) {
  const sources = String(env.SOURCES_OUTCOME || 'missing');
  const verses = String(env.VERSES_OUTCOME || 'missing');
  const failed = [];
  if (sources !== 'success') failed.push('sources');
  if (verses !== 'success') failed.push('verses');
  return { sources, verses, failed, ok: failed.length === 0 };
}

function runUrl(env = process.env) {
  const server = env.GITHUB_SERVER_URL || 'https://github.com';
  const repo = env.GITHUB_REPOSITORY || '';
  const id = env.GITHUB_RUN_ID || '';
  return repo && id ? server + '/' + repo + '/actions/runs/' + id : '';
}

export function failureBody(result, env = process.env) {
  const url = runUrl(env);
  const lines = ['The weekly source check failed.', '', 'Checks that did not pass:'];
  for (const key of result.failed) lines.push('- ' + CHECK_NAMES[key] + ' (step outcome: ' + result[key] + ')');
  lines.push('', 'How to see the details: open the workflow run and read the failed step.');
  if (url) lines.push('Run: ' + url);
  lines.push('', 'Run locally with internet access:', '```', 'node tools/check-sources.mjs', 'node tools/check-verses.mjs', '```');
  return lines.join('\n');
}

export function successComment(env = process.env) {
  const url = runUrl(env);
  return 'The weekly source check passed again' + (url ? ': ' + url : '.') + ' Closing this issue.';
}

/* Pure decision for the issue update, so the logic can be tested. */
export function planIssueAction(result, openIssue) {
  if (result.ok) {
    return openIssue ? { action: 'close', issue: openIssue } : { action: 'none' };
  }
  return openIssue ? { action: 'comment', issue: openIssue } : { action: 'create' };
}

export async function applyIssueAction(plan, result, env = process.env, fetchImpl = fetch) {
  const token = env.GITHUB_TOKEN;
  const repo = env.GITHUB_REPOSITORY;
  if (!token || !repo) throw new Error('GITHUB_TOKEN and GITHUB_REPOSITORY are needed to update the issue');
  const api = (env.GITHUB_API_URL || 'https://api.github.com').replace(/\/$/, '');
  const headers = {
    Authorization: 'Bearer ' + token,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json'
  };
  const base = api + '/repos/' + repo;
  let res;
  if (plan.action === 'none') return { action: 'none' };
  if (plan.action === 'create') {
    res = await fetchImpl(base + '/issues', {
      method: 'POST', headers,
      body: JSON.stringify({ title: ISSUE_TITLE, body: failureBody(result, env) })
    });
    if (!res.ok) throw new Error('Issue create failed: HTTP ' + res.status + ' ' + (await res.text()).slice(0, 200));
    const issue = await res.json();
    return { action: 'create', number: issue.number, url: issue.html_url };
  }
  if (plan.action === 'comment') {
    res = await fetchImpl(base + '/issues/' + plan.issue.number + '/comments', {
      method: 'POST', headers,
      body: JSON.stringify({ body: failureBody(result, env) })
    });
    if (!res.ok) throw new Error('Issue comment failed: HTTP ' + res.status);
    return { action: 'comment', number: plan.issue.number, url: plan.issue.html_url };
  }
  if (plan.action === 'close') {
    res = await fetchImpl(base + '/issues/' + plan.issue.number + '/comments', {
      method: 'POST', headers,
      body: JSON.stringify({ body: successComment(env) })
    });
    if (!res.ok) throw new Error('Issue comment failed: HTTP ' + res.status);
    res = await fetchImpl(base + '/issues/' + plan.issue.number, {
      method: 'PATCH', headers,
      body: JSON.stringify({ state: 'closed', state_reason: 'completed' })
    });
    if (!res.ok) throw new Error('Issue close failed: HTTP ' + res.status);
    return { action: 'close', number: plan.issue.number, url: plan.issue.html_url };
  }
  throw new Error('Unknown action: ' + plan.action);
}

async function findOpenIssue(env = process.env, fetchImpl = fetch) {
  const token = env.GITHUB_TOKEN, repo = env.GITHUB_REPOSITORY;
  const api = (env.GITHUB_API_URL || 'https://api.github.com').replace(/\/$/, '');
  const res = await fetchImpl(api + '/repos/' + repo + '/issues?state=open&per_page=100', {
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
  });
  if (!res.ok) throw new Error('Issue list failed: HTTP ' + res.status);
  const issues = await res.json();
  return (Array.isArray(issues) ? issues : []).find(i => !i.pull_request && i.title === ISSUE_TITLE) || null;
}

export function summaryText(result, env = process.env) {
  const lines = ['## Weekly source check', '', '| Check | Outcome |', '| --- | --- |'];
  for (const key of ['sources', 'verses']) lines.push('| ' + CHECK_NAMES[key] + ' | ' + result[key] + ' |');
  lines.push('', result.ok ? 'All checks passed.' : 'One or more checks failed. See the failed step above.');
  const url = runUrl(env);
  if (url) lines.push('', 'Run: ' + url);
  return lines.join('\n') + '\n';
}

async function main() {
  const result = checkOutcomes(process.env);
  const summary = summaryText(result);
  if (process.env.GITHUB_STEP_SUMMARY) {
    try { appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary); } catch (e) {}
    console.log(summary);
  }
  try {
    const openIssue = await findOpenIssue(process.env);
    const plan = planIssueAction(result, openIssue);
    const out = await applyIssueAction(plan, result, process.env);
    console.log('Issue action: ' + out.action + (out.url ? ' (' + out.url + ')' : ''));
  } catch (err) {
    console.error('Could not update the GitHub issue: ' + (err && err.message || err));
  }
  process.exit(result.ok ? 0 : 1);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) main();
