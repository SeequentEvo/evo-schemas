# Dependency management

How this repository keeps Dependabot security alerts under control. Nothing here merges,
approves or bypasses required reviews/checks. Version updates are out of scope; there is no `dependabot.yml`.

## How Dependabot works here

| Feature | Config | Notes |
|---|---|---|
| **Alerts** | Repo settings | GitHub scans `pyproject.toml`, `uv.lock` and requirements files against its advisory database. |
| **Security updates** | Repo settings | Dependabot opens a PR only when it can resolve a compatible patched version. If it cannot, **no PR is created**. |

This repository is a library and commits no `uv.lock`, so there is no lockfile for the triage workflow to update yet.

## Components

| Piece | Purpose |
|---|---|
| `.github/workflows/dependabot-triage.yml` | Weekly (Monday) and manual workflow that runs the script. |
| `.github/scripts/dependabot-triage.js` | Opens fix PRs for open alerts and maintains the tracking issue. |
| `.github/scripts/git-utils.js` | Creates verified commits through the API. |

## What the triage workflow does

On each run it reads the open Dependabot alerts, then:

1. **Opens a fix PR per committed uv lockfile** (branch `dependabot-triage/fix-<project>`) by running
   `uv lock --upgrade-package <pkg>==<lowest patched version>`. The PR is opened with a GitHub App token so checks run.
2. **Still opens the PR when the fix is not compatible.** If `uv lock` fails, or "succeeds" by dropping or downgrading a
   package, the PR is a **draft** labelled `needs-manual-fix` that adds the required minimums to
   `[tool.uv] constraint-dependencies` and leaves the lockfile stale. A person then relaxes or bumps the conflicting dependency.
3. Closes a fix PR and deletes its branch when no alerts remain for that lockfile.
4. Creates or updates **one** issue labelled `dependabot-triage` listing open alerts, fix PRs, Dependabot/fix PRs that are
   older than 7 days, failing, conflicting or major bumps, and a **Manual intervention needed** list.
   It is closed when nothing is outstanding and reopens if problems return.
5. **Fails the run** when anything needs manual intervention, so it is noticed.

Listed for manual intervention instead: alerts with no patched version, and alerts in manifests without a committed
lockfile (currently all of them, e.g. `pyproject.toml`), where the minimum version must be raised by hand. To automate
fixes, commit a `uv.lock`, add it to `PROJECTS` in the script and add a step to the workflow that installs `uv`.

Run it manually via *Actions → Dependabot Triage → Run workflow*; tick `dry_run` to only write the report to the job summary.

## Exceptions process

- **Alert does not apply / cannot be fixed:** dismiss it in *Security → Dependabot* with a reason and a comment explaining why.
  Dismissed alerts drop off the issue and the fix PR.
- **Failing or major-bump PRs:** fix manually in a separate PR through normal review; close the original if superseded.
