const fs = require('fs');
const { createVerifiedCommit } = require('./git-utils');

// ---- Config (the only repo-specific part) ----
const ISSUE_LABEL = 'dependabot-triage';
const ISSUE_TITLE = 'Dependabot triage: open alerts and pull requests';
const MANUAL_LABEL = 'needs-manual-fix';
const FIX_BRANCH_PREFIX = 'dependabot-triage/fix-';
const STALE_PR_DAYS = 7;
// uv projects with a committed uv.lock. `manifest` is the path Dependabot reports on alerts.
// This repo currently commits no lockfile (it is a library), so every alert is reported for
// manual intervention. To automate fixes, commit a uv.lock, add an "Install uv" step to the
// workflow (uv is not installed today because it is unused) and add an entry such as:
//   { slug: 'root', dir: '.', manifest: 'uv.lock', pyproject: 'pyproject.toml' }
const PROJECTS = [];
// ----------------------------------------------

const DAY = 86400000;
const sevRank = { critical: 0, high: 1, medium: 2, low: 3 };
const ageDays = (iso) => Math.floor((Date.now() - new Date(iso).getTime()) / DAY);
const major = (v) => (String(v || '').match(/\d+/) || [null])[0];
const versionParts = (v) => String(v).split(/[.+-]/).map((p) => parseInt(p, 10)).filter((n) => !Number.isNaN(n));
const compareVersions = (a, b) => {
  const x = versionParts(a);
  const y = versionParts(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return d;
  }
  return 0;
};

module.exports = async ({ github, context, core, exec }) => {
  const { owner, repo } = context.repo;
  const dryRun = process.env.DRY_RUN === 'true';
  const baseBranch = process.env.GITHUB_REF_NAME;
  const runUrl = `${context.serverUrl}/${owner}/${repo}/actions/runs/${context.runId}`;

  // Run a command without throwing on a non-zero exit; callers inspect exitCode/stdout/stderr.
  const run = async (cmd, args, cwd) =>
    exec.getExecOutput(cmd, args, { cwd, ignoreReturnCode: true, silent: true });
  // Last n lines of command output, used to keep PR bodies short.
  const tail = (text, n = 40) => text.trim().split('\n').slice(-n).join('\n');

  // Create a label if it does not exist yet, so labelling a PR/issue never fails.
  async function ensureLabel(name, color, description) {
    try {
      await github.rest.issues.getLabel({ owner, repo, name });
    } catch (e) {
      if (e.status !== 404) throw e;
      await github.rest.issues.createLabel({ owner, repo, name, color, description });
    }
  }

  // ---------------------------------------------------------------- alerts
  // Fetch every open Dependabot alert; paginate follows all pages (100 per page is the API maximum).
  const alerts = await github.paginate(github.rest.dependabot.listAlertsForRepo, {
    owner, repo, state: 'open', per_page: 100,
  });
  // Most severe first (unknown severities last), then oldest first.
  alerts.sort((a, b) =>
    (sevRank[a.security_vulnerability.severity] ?? 9) - (sevRank[b.security_vulnerability.severity] ?? 9) ||
    new Date(a.created_at) - new Date(b.created_at));

  // Things a human must look at. Reported in the tracking issue and cause the run to fail.
  const manualItems = [];
  // Lowest version that fixes the alert, or undefined if no fix has been released.
  const patchedOf = (a) => a.security_vulnerability.first_patched_version?.identifier;
  // Case 1: no patched version exists yet, so there is nothing to upgrade to.
  for (const a of alerts) {
    if (!patchedOf(a)) {
      manualItems.push(`Alert [#${a.number}](${a.html_url}) (${a.dependency.package.name}): no patched version available`);
    }
  }
  // Case 2: a fix exists, but the alert is in a file this script cannot update (anything other than the uv lockfiles in PROJECTS).
  const handledManifests = new Set(PROJECTS.map((p) => p.manifest));
  for (const a of alerts) {
    if (patchedOf(a) && !handledManifests.has(a.dependency.manifest_path)) {
      manualItems.push(`Alert [#${a.number}](${a.html_url}) (${a.dependency.package.name} in \`${a.dependency.manifest_path}\`): not a committed uv lockfile, raise the minimum version in the relevant pyproject.toml/requirements file manually`);
    }
  }

  // ------------------------------------------------------------- fix PRs
  const fixes = [];
  for (const project of PROJECTS) {
    const branch = `${FIX_BRANCH_PREFIX}${project.slug}`;
    const projectAlerts = alerts.filter((a) => a.dependency.manifest_path === project.manifest && patchedOf(a));

    const existing = (await github.rest.pulls.list({
      owner, repo, state: 'open', head: `${owner}:${branch}`, per_page: 1,
    })).data[0];

    if (!projectAlerts.length) {
      if (existing && !dryRun) {
        await github.rest.issues.createComment({
          owner, repo, issue_number: existing.number,
          body: `No open Dependabot alerts remain for \`${project.manifest}\`; closing (${runUrl}).`,
        });
        await github.rest.pulls.update({ owner, repo, pull_number: existing.number, state: 'closed' });
        await github.rest.git.deleteRef({ owner, repo, ref: `heads/${branch}` }).catch(() => {});
      }
      continue;
    }

    // Highest patched version per package
    const wanted = new Map();
    for (const a of projectAlerts) {
      const name = a.dependency.package.name;
      const v = patchedOf(a);
      if (!wanted.has(name) || compareVersions(v, wanted.get(name)) > 0) wanted.set(name, v);
    }
    const pins = [...wanted.entries()];

    await run('git', ['checkout', '--', '.']);
    const before = lockVersions(project.manifest);
    const lock = await run('uv', ['lock', ...pins.flatMap(([n, v]) => ['--upgrade-package', `${n}==${v}`])], project.dir);

    let status;
    let log = '';
    // uv can "succeed" by backtracking to old releases or dropping a package, so verify the result
    const problems = lock.exitCode === 0 ? lockProblems(before, lockVersions(project.manifest), pins) : [];
    if (lock.exitCode === 0 && !problems.length) {
      const changed = (await run('git', ['diff', '--name-only', 'HEAD'])).stdout.trim();
      status = changed ? 'fixed' : 'unchanged';
    } else {
      // No safe resolution: still open a PR carrying the required minimums so CI
      // fails visibly and a human resolves the conflict.
      status = 'conflict';
      log = lock.exitCode === 0
        ? `uv resolved, but the result was rejected:\n${problems.map((p) => `- ${p}`).join('\n')}`
        : tail(`${lock.stdout}\n${lock.stderr}`);
      await run('git', ['checkout', '--', '.']);
      addConstraints(project.pyproject, pins);
    }

    const fix = { project, branch, status, pins, projectAlerts, prUrl: existing?.html_url ?? null };
    fixes.push(fix);
    if (status === 'unchanged') {
      manualItems.push(`\`${project.manifest}\`: \`uv lock\` changed nothing but alerts are still open; check whether the alerts are stale or the vulnerable package is pinned elsewhere`);
      continue;
    }
    if (status === 'conflict') {
      manualItems.push(`\`${project.manifest}\`: no compatible resolution for ${pins.map(([n, v]) => `${n}>=${v}`).join(', ')}; PR opened with the constraint added and a stale lockfile`);
    }
    if (dryRun) continue;

    const sha = await createVerifiedCommit({
      github, owner, repo,
      commitMessage: `Fix Dependabot alerts in ${project.manifest}`,
    });
    if (!sha) continue;
    try {
      await github.rest.git.updateRef({ owner, repo, ref: `heads/${branch}`, sha, force: true });
    } catch (e) {
      if (e.status !== 404 && e.status !== 422) throw e;
      await github.rest.git.createRef({ owner, repo, ref: `refs/heads/${branch}`, sha });
    }

    const body = fixBody({ status, pins, projectAlerts, log, project, runUrl });
    const title = `Fix Dependabot alerts in ${project.manifest}`;
    let pr = existing;
    if (pr) {
      await github.rest.pulls.update({ owner, repo, pull_number: pr.number, title, body });
    } else {
      pr = (await github.rest.pulls.create({
        owner, repo, title, body, head: branch, base: baseBranch, draft: status === 'conflict',
      })).data;
    }
    await ensureLabel(MANUAL_LABEL, 'd93f0b', 'Automated dependency fix that needs a human to resolve');
    const labels = ['dependencies', 'ignore-for-release'];
    if (status === 'conflict') labels.push(MANUAL_LABEL);
    await github.rest.issues.addLabels({ owner, repo, issue_number: pr.number, labels });
    if (status !== 'conflict') {
      await github.rest.issues.removeLabel({ owner, repo, issue_number: pr.number, name: MANUAL_LABEL }).catch(() => {});
    }
    fix.prUrl = pr.html_url;
    core.info(`${existing ? 'Updated' : 'Created'} PR #${pr.number} (${status}).`);
  }

  // -------------------------------------------------- PRs needing attention
  const prs = (await github.paginate(github.rest.pulls.list, {
    owner, repo, state: 'open', per_page: 100,
  })).filter((p) => p.user.login === 'dependabot[bot]' || p.head.ref.startsWith(FIX_BRANCH_PREFIX));

  const prRows = [];
  for (const pr of prs) {
    const sha = pr.head.sha;
    const checks = await github.paginate(github.rest.checks.listForRef, { owner, repo, ref: sha, per_page: 100 });
    const failing = checks
      .filter((c) => ['failure', 'timed_out', 'cancelled', 'action_required'].includes(c.conclusion))
      .map((c) => c.name);
    const combined = await github.rest.repos.getCombinedStatusForRef({ owner, repo, ref: sha });
    for (const s of combined.data.statuses) {
      if (['failure', 'error'].includes(s.state)) failing.push(s.context);
    }
    const text = `${pr.title}\n${pr.body || ''}`;
    const bumps = [...text.matchAll(/from v?([\w.\-]+) to v?([\w.\-]+)/g)];
    const isMajor = bumps.some((m) => major(m[1]) !== null && major(m[1]) !== major(m[2]));
    const age = ageDays(pr.created_at);
    const flags = [];
    if (age > STALE_PR_DAYS) flags.push(`stale (${age}d)`);
    if (failing.length) flags.push(`failing: ${[...new Set(failing)].join(', ')}`);
    if (isMajor) flags.push('major bump');
    if (pr.mergeable_state === 'dirty') flags.push('merge conflicts');
    if (flags.length) {
      prRows.push({ pr, age, flags });
      if (failing.length || isMajor || pr.mergeable_state === 'dirty') {
        manualItems.push(`PR [#${pr.number}](${pr.html_url}): ${flags.join('; ')}`);
      }
    }
  }

  // ---------------------------------------------------------------- report
  const lines = [`_Updated ${new Date().toISOString()} by [workflow run](${runUrl})._`, ''];
  lines.push(`## Open Dependabot alerts (${alerts.length})`, '');
  if (alerts.length) {
    lines.push('| Severity | Package | Manifest | Patched version | Age | Alert |', '|---|---|---|---|---|---|');
    for (const a of alerts) {
      lines.push(`| ${a.security_vulnerability.severity} | ${a.dependency.package.name} | ${a.dependency.manifest_path} | ${patchedOf(a) ?? '**none**'} | ${ageDays(a.created_at)}d | [#${a.number}](${a.html_url}) |`);
    }
  } else {
    lines.push('None 🎉');
  }

  const fixRows = fixes.filter((f) => f.prUrl || (dryRun && f.status !== 'unchanged'));
  if (fixRows.length) {
    lines.push('', `## Automated fix PRs${dryRun ? ' (dry run: not created)' : ''}`, '', '| Project | Result | PR |', '|---|---|---|');
    for (const f of fixRows) {
      lines.push(`| \`${f.project.manifest}\` | ${f.status === 'conflict' ? 'needs manual fix' : 'lockfile updated'} | ${f.prUrl ?? '-'} |`);
    }
  }

  lines.push('', `## Pull requests needing attention (${prRows.length})`, '');
  if (prRows.length) {
    lines.push('| PR | Age | Flags |', '|---|---|---|');
    for (const r of prRows) {
      lines.push(`| [#${r.pr.number}](${r.pr.html_url}) ${r.pr.title.replace(/\|/g, '\\|')} | ${r.age}d | ${r.flags.join('; ')} |`);
    }
  } else {
    lines.push(`No open Dependabot or fix PRs older than ${STALE_PR_DAYS} days, failing checks, or major bumps.`);
  }
  if (manualItems.length) {
    lines.push('', '## 🔧 Manual intervention needed', '', ...manualItems.map((i) => `- ${i}`));
  }
  lines.push('', '---', 'Dismiss alerts that do not apply with a reason. See `docs/dependency-management.md`.');
  const body = lines.join('\n');
  const clean = alerts.length === 0 && prRows.length === 0;

  await core.summary.addRaw(body).write();
  if (dryRun) {
    core.info('Dry run: no branches, PRs or issues were modified.');
  } else {
    await upsertIssue(body, clean);
  }

  if (manualItems.length) {
    core.setFailed(`Dependabot triage found ${manualItems.length} item(s) needing manual intervention.`);
  }

  // ------------------------------------------------------------- helpers
  async function upsertIssue(issueBody, isClean) {
    await ensureLabel(ISSUE_LABEL, 'ededed', 'Tracking issue maintained by the Dependabot triage workflow');
    const existing = (await github.paginate(github.rest.issues.listForRepo, {
      owner, repo, labels: ISSUE_LABEL, state: 'all', per_page: 100,
    })).filter((i) => !i.pull_request).sort((a, b) => a.number - b.number);
    const open = existing.find((i) => i.state === 'open') ?? null;
    const last = existing[existing.length - 1] ?? null;

    if (isClean) {
      if (open) {
        await github.rest.issues.createComment({ owner, repo, issue_number: open.number, body: issueBody });
        await github.rest.issues.update({ owner, repo, issue_number: open.number, state: 'closed', state_reason: 'completed', body: issueBody });
        core.info(`Closed issue #${open.number}: clean.`);
      }
      return;
    }
    const target = open ?? last;
    if (target) {
      await github.rest.issues.update({ owner, repo, issue_number: target.number, title: ISSUE_TITLE, body: issueBody, state: 'open' });
      core.info(`Updated issue #${target.number}.`);
    } else {
      const created = await github.rest.issues.create({ owner, repo, title: ISSUE_TITLE, body: issueBody, labels: [ISSUE_LABEL] });
      core.info(`Created issue #${created.data.number}.`);
    }
  }
};

function lockVersions(file) {
  const map = new Map();
  const re = /^\[\[package\]\]\r?\nname = "([^"]+)"\r?\nversion = "([^"]+)"/gm;
  for (const m of fs.readFileSync(file, 'utf8').matchAll(re)) {
    const name = m[1].toLowerCase().replace(/[-_.]+/g, '-');
    if (!map.has(name)) map.set(name, []);
    map.get(name).push(m[2]);
  }
  return map;
}

const maxVersion = (versions) => versions.reduce((a, b) => (compareVersions(a, b) >= 0 ? a : b));

function lockProblems(before, after, pins) {
  const problems = [];
  const pinned = new Set();
  for (const [name, patched] of pins) {
    const key = name.toLowerCase().replace(/[-_.]+/g, '-');
    pinned.add(key);
    const versions = after.get(key);
    if (!versions) problems.push(`${name} is no longer in the lockfile`);
    else if (versions.some((v) => compareVersions(v, patched) < 0)) problems.push(`${name} is still below ${patched} (${versions.join(', ')})`);
  }
  for (const [name, versions] of before) {
    if (pinned.has(name)) continue;
    const now = after.get(name);
    if (!now) problems.push(`${name} was removed`);
    else if (compareVersions(maxVersion(now), maxVersion(versions)) < 0) problems.push(`${name} was downgraded ${maxVersion(versions)} -> ${maxVersion(now)}`);
  }
  return problems;
}

function addConstraints(file, pins) {
  const text = fs.readFileSync(file, 'utf8');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const items = pins.map(([n, v]) => `  "${n}>=${v}",`).join(eol);
  let out;
  if (/^constraint-dependencies\s*=\s*\[/m.test(text)) {
    out = text.replace(/^constraint-dependencies\s*=\s*\[/m, (m) => `${m}${eol}${items}`);
  } else if (/^\[tool\.uv\]\s*$/m.test(text)) {
    out = text.replace(/^\[tool\.uv\]\s*$/m, (m) => `${m}${eol}constraint-dependencies = [${eol}${items}${eol}]`);
  } else {
    out = `${text.replace(/\s*$/, '')}${eol}${eol}[tool.uv]${eol}constraint-dependencies = [${eol}${items}${eol}]${eol}`;
  }
  fs.writeFileSync(file, out);
}

function fixBody({ status, pins, projectAlerts, log, project, runUrl }) {
  const lines = [`Automated fix for open Dependabot alerts in \`${project.manifest}\` (generated by [Dependabot Triage](${runUrl})).`, ''];
  lines.push('| Package | Minimum patched version | Alerts |', '|---|---|---|');
  for (const [name, version] of pins) {
    const links = projectAlerts
      .filter((a) => a.dependency.package.name === name)
      .map((a) => `[#${a.number}](${a.html_url})`).join(', ');
    lines.push(`| ${name} | ${version} | ${links} |`);
  }
  lines.push('');
  if (status === 'conflict') {
    lines.push(
      '## ⚠️ Needs manual resolution',
      '',
      '`uv lock` could not find a compatible set of versions, so this PR only adds the required minimums to ' +
        '`constraint-dependencies` and **the lockfile is out of date**. ' +
        'Relax or bump the conflicting direct dependency and run `uv lock` in a separate PR.',
      '',
      '<details><summary>uv output</summary>',
      '',
      '```',
      log,
      '```',
      '',
      '</details>',
    );
  } else {
    lines.push('The lockfile was updated with `uv lock --upgrade-package`. CI results show whether the upgrade is compatible.');
  }
  lines.push('', 'This branch is overwritten on each run. To fix it by hand, open a separate PR and close this one.');
  return lines.join('\n');
}
