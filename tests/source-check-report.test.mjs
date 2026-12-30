import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  ISSUE_TITLE, checkOutcomes, planIssueAction, applyIssueAction,
  failureBody, successComment, summaryText
} from '../tools/report-source-check.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const env = {
  GITHUB_TOKEN: 'test-token', GITHUB_REPOSITORY: 'owner/repo',
  GITHUB_RUN_ID: '123', GITHUB_SERVER_URL: 'https://github.com',
  SOURCES_OUTCOME: 'success', VERSES_OUTCOME: 'success'
};

test('checkOutcomes lists each check that did not pass', () => {
  assert.deepEqual(checkOutcomes(env), { sources: 'success', verses: 'success', failed: [], ok: true });
  const one = checkOutcomes({ ...env, VERSES_OUTCOME: 'failure' });
  assert.equal(one.ok, false);
  assert.deepEqual(one.failed, ['verses']);
  const none = checkOutcomes({});
  assert.equal(none.ok, false);
  assert.deepEqual(none.failed, ['sources', 'verses']);
  const skipped = checkOutcomes({ ...env, SOURCES_OUTCOME: 'skipped' });
  assert.deepEqual(skipped.failed, ['sources']);
});

test('planIssueAction opens, comments, closes, or does nothing', () => {
  const fail = checkOutcomes({ ...env, SOURCES_OUTCOME: 'failure' });
  const pass = checkOutcomes(env);
  assert.equal(planIssueAction(fail, null).action, 'create');
  assert.equal(planIssueAction(fail, { number: 7 }).action, 'comment');
  assert.equal(planIssueAction(pass, { number: 7 }).action, 'close');
  assert.equal(planIssueAction(pass, null).action, 'none');
});

test('the issue body and summary name the failed check and the run link', () => {
  const fail = checkOutcomes({ ...env, VERSES_OUTCOME: 'failure' });
  const body = failureBody(fail, env);
  assert.match(body, /tools\/check-verses\.mjs/);
  assert.match(body, /https:\/\/github\.com\/owner\/repo\/actions\/runs\/123/);
  assert.match(body, /node tools\/check-verses\.mjs/);
  assert.doesNotMatch(body, /tools\/check-sources\.mjs \(step outcome/);
  const pass = checkOutcomes(env);
  assert.match(summaryText(pass, env), /All checks passed\./);
  assert.match(summaryText(fail, env), /One or more checks failed\./);
  assert.match(successComment(env), /actions\/runs\/123/);
});

test('applyIssueAction creates an issue when none is open and closes it after a pass', async () => {
  const fail = checkOutcomes({ ...env, SOURCES_OUTCOME: 'failure' });
  const pass = checkOutcomes(env);
  const calls = [];
  const fakeFetch = async (url, opts = {}) => {
    calls.push({ url, method: opts.method || 'GET', body: opts.body ? JSON.parse(opts.body) : null, auth: (opts.headers || {}).Authorization });
    if (url.endsWith('/issues') && opts.method === 'POST') {
      return { ok: true, status: 201, json: async () => ({ number: 9, html_url: 'https://github.com/owner/repo/issues/9' }) };
    }
    return { ok: true, status: 200, json: async () => ({}) };
  };
  const created = await applyIssueAction(planIssueAction(fail, null), fail, env, fakeFetch);
  assert.deepEqual(created, { action: 'create', number: 9, url: 'https://github.com/owner/repo/issues/9' });
  assert.equal(calls[0].url, 'https://api.github.com/repos/owner/repo/issues');
  assert.equal(calls[0].method, 'POST');
  assert.equal(calls[0].body.title, ISSUE_TITLE);
  assert.equal(calls[0].auth, 'Bearer test-token');

  calls.length = 0;
  const none = await applyIssueAction(planIssueAction(pass, null), pass, env, fakeFetch);
  assert.equal(none.action, 'none');
  assert.equal(calls.length, 0);

  calls.length = 0;
  const closed = await applyIssueAction(planIssueAction(pass, { number: 9, html_url: 'url9' }), pass, env, fakeFetch);
  assert.equal(closed.action, 'close');
  assert.equal(calls.length, 2);
  assert.match(calls[0].url, /\/issues\/9\/comments$/);
  assert.equal(calls[1].method, 'PATCH');
  assert.equal(calls[1].body.state, 'closed');
});

test('the weekly source workflow reports failures in an issue and stays red', () => {
  const yaml = readFileSync(join(root, '.github/workflows/source-check.yml'), 'utf8');
  assert.match(yaml, /permissions:\s*\n\s*contents:\s*read\s*\n\s*issues:\s*write/);
  assert.match(yaml, /continue-on-error:\s*true/);
  assert.match(yaml, /node tools\/report-source-check\.mjs/);
  assert.match(yaml, /SOURCES_OUTCOME:\s*\$\{\{\s*steps\.sources\.outcome\s*\}\}/);
  assert.match(yaml, /VERSES_OUTCOME:\s*\$\{\{\s*steps\.verses\.outcome\s*\}\}/);
  assert.match(yaml, /if:\s*always\(\)/);
  assert.match(yaml, /GITHUB_TOKEN:\s*\$\{\{\s*secrets\.GITHUB_TOKEN\s*\}\}/);
});
