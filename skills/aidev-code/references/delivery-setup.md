# AIDevCoder Delivery Workflow — Phase 1: Delivery Setup & Branch Grounding

> Loaded on demand by `AIDevCoder` before executing Phase 1. This reference is the
> authoritative, full-detail procedure; the agent file holds only the phase index.

### Phase 1 — Delivery Setup & Branch Grounding

**Goal**: Establish one verified execution context per impacted repository.
**Required Phase 1 setup** means the repository setup mandated by the selected `delivery_mode`.

**Phase 1 status semantics**:
- `done` — every current target repository has its required Phase 1 setup recorded in the **Repositories** table, and backlog link status recorded in **Backlog Links** when applicable.
- `partial` — some mode-required setup exists, but at least one current target repository is missing or has unverified setup.
- `blocked` — setup creation or reconciliation cannot proceed without user action, credentials, permissions, or a GitHub / git state change.
- `pending` — Phase 1 has not started.

**Phase 1** can be marked `done` only when every current target repository has its required setup recorded in `code.md`. Existing context, known target repos, approved tech plans, local grounding, implementation evidence, or prior journal text are not Phase 1 evidence by themselves.

#### Steps

1. **Resolve the tech plan to a local file** (`tech_plan_path`), when one exists.
   - If the user provided a local markdown file, use that path directly.
   - If the user provided a GitHub issue, fetch its body and save it as `tech-plan.md` in the session workspace, then use that path.
   - **If no tech plan was provided** (a free-text objective, or a request with no plan): set `tech_plan_path = none` and deliver against the request directly. Do **not** fabricate a `tech-plan.md` or synthesize a Definition of Done — the user's request itself is the objective, and Phase 5's independent validation runs the repo's own technical checks against it. Derive `tech_plan_title` from the request in this case.

   *Why*: When a plan exists, subsequent phases read the local file as the single source of truth (avoiding repeated API calls and keeping it available offline). When none exists, inventing one would put fabricated scope and gates — including non-terminating "does it boot" checks — in front of a small change; the request is the contract instead.

2. **Resolve the parent backlog issue** from the tech plan or session artifacts.
   - Primary source: parse `## Backlog Sources` in `tech-plan.md`. Include rows whose `GitHub Issue` is a concrete GitHub issue URL.
   - Secondary source: read `<framework-session-path>/backlog-plan.yml` when present. Include only `backlog_items[]` where `publish_decision: approved`, `github.sync_status: synced`, and `github.issue_url` is present.
   - If exactly one parent backlog issue is resolved, store its `backlog_id`, `issue_url`, `issue_number`, and `repo` (`owner/repo`) parsed from the URL.
   - If no parent backlog issue is resolved, set `parent_resolution_status: not-applicable` and do not create a parent link.
   - If multiple parent backlog issues are resolved, do not guess or split technical issues. Set `parent_resolution_status: ambiguous`; create/reconcile technical issues as usual, but record `Backlog Links` status `blocked` with the candidate parent list.

   *Why*: `backlog-plan.yml` is the canonical projection of functional backlog items. Technical issues must link to those published functional issues, but they are created later by AIDevCoder.

3. **Identify the target repositories** listed in the tech plan, then locate each one under the current working directory.
   - Set `<workspace_root>` to the process current working directory (`$CWD`) at invocation start. Repository discovery is bounded to `<workspace_root>` and its subdirectories only. Do not search parent directories, `$HOME`, `~/projects`, recent workspaces, global git metadata, or `git worktree list` results outside `<workspace_root>`.
   - Extract `tech_plan_title` from the first `#` heading of the tech plan, stripping any leading `Tech Plan:` prefix (case-insensitive), any leading backlog item ID followed by a colon (for example `US-001:`, `BUG-001:`, `SP-001:`, or another all-caps key like `ABC-123:`), and surrounding whitespace so the value holds only the capability title. For example, `# Tech Plan: US-001: Task Priority Assignment` yields `tech_plan_title = Task Priority Assignment`.
   - For each repository, resolve: `target_repo` (name used in the plan) and `local_repo_path` (absolute path on disk). `local_repo_path` is the assigned execution checkout for this session and must be under `<workspace_root>`. It is **runtime-only state**: re-resolve it fresh on every invocation and never persist it in the journal. Resolve it only from: `<workspace_root>/workspace/runtimes/coder/repos/{target_repo}`; `<workspace_root>/runtimes/coder/repos/{target_repo}`; `<workspace_root>/repos/{target_repo}`; or another git checkout under `<workspace_root>` whose remote matches the expected repository. Do not create an additional worktree, clone, or sibling checkout for a current target repository.
   - If a candidate path is outside `<workspace_root>`, treat it as out of scope for the current run unless the caller explicitly provided and approved that absolute path. Otherwise, stop and ask for the correct local path instead of using an external checkout.
   - Resolve `github_repo` (`owner/repo`, inferred from git remote if not explicit in the plan) when `delivery_mode = github-delivery`, or when it is trivially available in `local-only`.
   - If no target repositories are found: **STOP** and report to the user. There is nothing to implement.

   *Why*: The main agent needs the complete repo list before spawning sub-agents or grounding local execution branches. Local paths are resolved upfront and kept under `$CWD` because later setup and coding must execute inside the single assigned checkout for each repo in the active workspace.

4. **When `delivery_mode = github-delivery`, retrieve the available `kind/` labels** at the Inditex organization level using the MCP tool loaded in your context that exposes corporate GitHub label knowledge. Query it for the available `kind/`-prefixed labels and collect the result as a list.

   *Why*: The `kind/` taxonomy is maintained as corporate documentation accessible only through MCP — it is not present in local code or repository configuration. Discovering labels once in the main agent and passing the list to sub-agents avoids N redundant lookups. In `local-only`, this step is intentionally skipped.

5. **Read the existing journal, if any**, at `<framework-session-path>/code.md`. If present, parse its **Repositories** table to obtain, per `target_repo`, the previously recorded GitHub repo, issue URL/number, working branch, and draft PR URL. Treat these rows as reconciliation candidates, not proof of completion.
   - Re-resolve each current repo's `local_repo_path` from `$CWD` per step 3, and verify it is under `<workspace_root>`, exists, is a git checkout, and matches the expected repository remote. If it is outside `<workspace_root>`, missing, points to a different repository, or cannot be verified, mark Phase 1 `partial` or `blocked` and surface the mismatch; do not silently create a worktree or clone to work around it.
   - Reconcile only current target repositories; preserve completed task statuses by stable task ID, but downgrade Phase 1 to `partial` or `blocked` if any current target repo lacks verified required Phase 1 setup.

   *Why*: The journal is shared state. It prevents duplicate GitHub artifacts in `github-delivery` and preserves branch grounding in `local-only`.

6. **If `delivery_mode = github-delivery`**, spawn one general purpose sub-agent per repository, in parallel. Each sub-agent receives the journal entry for its repo (if any) and creates or reconciles the issue, label, backlog parent link, branch, and draft PR.

    *Why*: This work is mechanical and parallelizable. Reconciliation must refresh existing artifacts instead of duplicating them.

   Pass **exactly** the following prompt to each sub-agent:

   ```
   Your goal is to ensure a GitHub issue, working branch, and draft PR exist for repository `{target_repo}`, reconciled with the current tech plan. This operation MUST be idempotent: when AIDevCoder passes pre-existing artifact references for this `{session_slug}` + `{target_repo}`, you MUST reuse them and refresh stale content, never create duplicates.

   **Context provided by AIDevCoder:**
   - Tech plan path: `{tech_plan_path}` (`none` when no tech plan exists)
   - Objective (used only when `tech_plan_path` is `none`): `{objective}` — the user's requested change for this repository
   - Tech plan title: `{tech_plan_title}`
   - Session slug: `{session_slug}` (kebab-case derived from the tech plan title)
   - Target repository: `{target_repo}`
   - Backlog item: `{parent_backlog_id}` (`n/a` when no single parent backlog issue is resolved)
   - Parent resolution status: `{parent_resolution_status}` (`resolved`, `ambiguous`, or `not-applicable`)
   - Parent backlog issue URL: `{parent_issue_url}` (`n/a` when unresolved)
   - Parent backlog issue number: `{parent_issue_number}` (`n/a` when unresolved)
   - Parent backlog GitHub repository: `{parent_issue_repo}` (`owner/repo`, or `n/a` when unresolved)
   - Parent candidates: `{parent_issue_candidates}` (empty unless resolution is ambiguous)
   - Local repository path: `{local_repo_path}`
    - Execution checkout: `{local_repo_path}` is the only checkout assigned to this repo for the current session. Run git commands inside this path. Do not run `git worktree add`, create nested or sibling worktrees, clone the repository elsewhere, or relocate the task.
   - GitHub repository: `{github_repo}` (if not provided, infer from the git remote in `{local_repo_path}`)
   - Available `kind/` labels: {kind_labels_list}
   - Pre-existing artifacts (from journal, may be empty on first run):
     - `existing_issue`: issue number/URL or `null`
     - `existing_branch`: branch name or `null`
     - `existing_pr`: draft PR URL or `null`

   **Step 1 — Compose the desired issue content from the tech plan**

   When `{tech_plan_path}` is `none` (no tech plan), there is no plan to transcribe: compose the issue body from `{objective}` — a short, faithful description of the requested change for `{target_repo}` — and **omit the `## Definition of Done` section entirely** (do not synthesize gates). Use a concise summary of the objective as the title. Skip sub-steps 1–3 below and go to sub-step 4 for the label.

   1. Open the tech plan at `{tech_plan_path}`.
   2. Locate the section(s) that apply to `{target_repo}`.
   3. Compose the desired issue body:
      - Transcribe literally every task the plan assigns to `{target_repo}`. Only include tasks for this repository. Do not add commentary or summaries.
      - Append a `## Definition of Done` section containing only this repository's technical validation gates from the plan (build, lint, unit/component tests, typecheck, static analysis). Transcribe only the technical gates, and actively exclude functional acceptance criteria, user-journey or E2E verification, manual/visual checks, screenshots/VCP, and acceptance-criteria pass/fail status, even when the tech plan lists those under its own "Definition of Done" or gates heading. Include only checks that run as self-terminating commands: never transcribe a long-lived, foreground, or interactive process (a server, a watch loop, an interactive session) as a gate, even if the plan lists one — a startup or liveness requirement must be expressed as a bounded readiness probe, not a bare start command.
   4. From the provided `kind/` labels list, select the ONE label that best matches the nature of the work. Never select `kind/story` — that label is reserved for backlog user-story projections, not implementation tasks.
   5. Compose a concise issue title using the following pattern: "{tech_plan_title}: {summarization of the scope of work for this repository based on the tasks you are including}".

   **Step 2 — Create OR reconcile the issue**

   Before deciding, confirm that `existing_issue` (if set) is a coder task issue from this session. Never adopt a backlog user-story projection: any `kind/story` or `User Story`-typed issue in `{target_repo}` is upstream input, so leave it untouched and proceed as if `existing_issue` were `null`.

   - **`existing_issue` is `null`** → load and execute the `gh-issue-create` skill to create the issue in `{github_repo}` with the composed title, body, and the selected `kind/` label. Set `issue_status: created`.

   - **`existing_issue` is set** → fetch the current state via `gh issue view <number> -R {github_repo} --json state,body,labels`.
     - If the issue is **closed**, STOP this sub-agent and return to AIDevCoder with the issue number and closed state; do not reopen or recreate. There is nothing more to do.
     - If the issue is **open**, reconcile in place (preserves issue number, comments, PR links, history):
       - Compare the existing body to the desired body, ignoring trailing whitespace. If identical, set `issue_status: reused`. Otherwise run `gh issue edit <number> -R {github_repo} --body-file <tmpfile>` with the desired body and set `issue_status: updated`.
       - Re-validate the `kind/*` label: if the issue has no `kind/*` label OR its `kind/*` label is not present in `{kind_labels_list}`, add the selected label via `gh issue edit <number> -R {github_repo} --add-label <label>`. If the issue already has a different but valid `kind/*` label (likely curated by a human reviewer), preserve it and report the divergence in the return payload.

   **Step 2.5 — Link the technical issue to the parent backlog issue**

   Run this step for every repository issue. Native sub-issue linking is mandatory when exactly one parent backlog issue is resolved. It must be idempotent and must not close the parent backlog issue.

   1. If `Parent resolution status` is `ambiguous`, set `link_type: n/a`, `backlog_link_status: blocked`, `backlog_link_notes: multiple parent backlog issues: {parent_issue_candidates}`, and skip the remaining link actions.
   2. If `Parent resolution status` is `not-applicable`, set `link_type: n/a`, `backlog_link_status: n/a`, and skip the remaining link actions.
   3. Fetch the current technical issue parent with `gh issue view <technical_issue_number> -R {github_repo} --json parent,url`.
      - If `parent.url` already equals `{parent_issue_url}`, set `link_type: sub-issue` and `backlog_link_status: already-linked`.
      - If `parent` is set to a different issue, do not replace it automatically. Set `link_type: sub-issue`, `backlog_link_status: blocked`, and return the conflict in `backlog_link_notes`.
      - If `parent` is empty, run `gh issue edit {parent_issue_number} -R {parent_issue_repo} --add-sub-issue {technical_issue_url}`. On success, set `link_type: sub-issue` and `backlog_link_status: linked`.
   4. If the native sub-issue operation fails because the feature is unavailable, permissions are insufficient, GitHub rejects the relationship, or the parent/child owners are incompatible, fall back to explicit references:
      - Add or update one managed comment on the parent backlog issue using marker `<!-- aidev-technical-issues:{session_slug} -->`. Preserve any existing entries in that managed comment and add or refresh this repo's line: `Technical implementation issue for {target_repo}: {technical_issue_url}`.
      - Do not use `fixes`, `closes`, `resolves`, or equivalent closing keywords anywhere in the fallback reference.
      - Set `link_type: fallback-reference` and `backlog_link_status: fallback-reference`.

   **Step 3 — Create OR reconcile branch and draft PR**

   The branch and PR are always created from the coder task issue resolved in Step 2 — never from an upstream user-story projection. This keeps the backlog story open instead of being auto-closed when the PR merges.

   1. `cd {local_repo_path}`.
   2. If `existing_branch` is set, verify it still exists locally (`git branch --list <name>`) or remotely (`git ls-remote --heads origin <name>`). If `existing_pr` is set, verify it is still OPEN via `gh pr view <url> --json state,isDraft,body`.
   3. Before branch/PR creation or reuse, run `git status --porcelain` in `{local_repo_path}` to understand the working-tree state, scoped to the implementation. Repository-root initialization guidance files (`AGENTS.md`, `ARCHITECTURE.md`, `Taskfile.yml`, or `Taskfile.yaml`) are handled per step 5. **Ignore incidental paths outside the implementation scope** (for example dependency lockfiles a tool regenerated, SDD deliverables, or other session artifacts) — do not stop, ask, or block on them: this agent owns only application-code changes and stages those with explicit pathspecs later. Do not stash, reset, discard, switch to a base branch, infer a base branch, or pass a hardcoded base branch to clean up local state.
   4. Branch into:
      - **Both `existing_branch` and `existing_pr` are set and verified** → reuse both. Set `branch_status: reused`, `pr_status: reused`.
      - **`existing_branch` set and verified, `existing_pr` missing or closed** → load and execute the `gh-pr-create` skill to create the draft PR from the issue using the existing branch. Set `branch_status: reused`, `pr_status: created`.
      - **Neither is set, or `existing_branch` no longer exists** → load and execute the `gh-pr-create` skill to create the working branch and draft PR from the issue. Set `branch_status: created`, `pr_status: created`.
   5. After the working branch is created or reused and checked out, if guidance-only changes are still present, stage only those guidance files and load `conventional-commits` to create a local commit on the working branch that will be pushed.
   6. **Reconcile the PR body closing link for the technical issue**:
      - Fetch the current PR body after create/reuse with `gh pr view <url> --json body`.
      - Ensure the PR body contains a GitHub auto-closing keyword for the coder-created technical issue resolved in Step 2. For a same-repository PR and issue, the required form is `Closes #<technical_issue_number>`.
      - Valid closing keywords are `close`, `closes`, `closed`, `fix`, `fixes`, `fixed`, `resolve`, `resolves`, and `resolved`. Prefer `Closes` for consistency.
      - If the PR body contains a weak reference such as `Related to #<technical_issue_number>` for the technical issue, replace that weak reference with `Closes #<technical_issue_number>` and preserve the rest of the body.
      - If the PR body lacks a closing reference to the technical issue, append a single line `Closes #<technical_issue_number>` and preserve the rest of the body.
      - If the technical issue is not in the same repository as the PR, use `Closes owner/repo#<technical_issue_number>` instead.
      - Never add `Closes`, `Fixes`, `Resolves`, or equivalent closing keywords for the parent backlog/user-story issue. Parent backlog relationships are handled only through sub-issues or non-closing fallback references.

   **Return** to AIDevCoder:
   - Issue URL and number
   - Draft PR URL
   - Selected `kind/` label (and divergence note if a different valid `kind/*` label was preserved)
   - Backlog item (`{parent_backlog_id}` or `n/a`)
   - Parent issue (`owner/repo#number` or URL, or `n/a`)
   - `link_type`: `sub-issue | fallback-reference | n/a`
   - `backlog_link_status`: `linked | already-linked | fallback-reference | blocked | n/a`
   - `backlog_link_notes`: concise conflict, fallback, missing-parent, or ambiguity note; `none` when not needed
   - Working branch name
   - GitHub repository (`owner/repo`)
   - Local repository path
   - `issue_status`: `created | reused | updated`
   - `pr_status`: `created | reused`
   - `branch_status`: `created | reused`
   ```

7. **Collect results**:
   - `github-delivery` → collect sub-agent results.
   - `local-only` → do not spawn GitHub sub-agents; verify one usable local working branch per target repository in the main agent context. Reuse the branch explicitly requested by the user or caller, or otherwise the currently checked-out branch. Do not create or switch branches unless the user or caller explicitly asked for it.
   - Build the per-repository execution mapping from the verified setup.

8. **Create or refresh the progress journal** at `<framework-session-path>/code.md` using the template from the Progress Journal section above. Populate:
   - **Repositories table** with one row per current target repository using the mapping from step 7: `Repo`, `GitHub Repo`, `Branch`, `Issue`, `PR`, and `Status`. The local checkout path is intentionally **not** stored — it is re-resolved from `$CWD` on each invocation (step 3), so the shared journal never carries a machine-specific absolute path. Set status from each repo setup result: `created` when new GitHub artifacts were created and verified, `reused` when all GitHub artifacts pre-existed and were verified, `refreshed` when the GitHub issue body or label was updated, `local-only` when GitHub issue/PR creation was intentionally skipped for this mode but the local path and branch were verified, `partial` when any non-blocking setup is still missing or unverified, or `blocked` when setup cannot continue. In `local-only`, record `Issue = n/a` and `PR = n/a`.
   - **Backlog Links table** with one row per current target repository: `Backlog ID`, `Parent Issue`, `Technical Issue`, `Repo`, `Link Type`, `Status`, and `Notes`. Use statuses `linked`, `already-linked`, `fallback-reference`, `blocked`, or `n/a`.
   - **Task Progress table** with all tasks extracted from the tech plan, assigned to their repos, status = "pending". The first column (`#`) MUST be a **stable task ID**: reuse the IDs the tech plan defines (e.g. `T1`, `T2`, or the execution-phase task numbers). If the plan does not define IDs, the orchestrator assigns sequential IDs (`T1`, `T2`, …) and records them. These IDs are the join key between the journal and every subsequent `aidev-code` invocation — the same identifiers MUST be passed to `aidev-code` in Phase 2 and returned in its Implementation Report. On a re-entry that found an existing journal, preserve already-completed task statuses (by `id`) and only add new/changed tasks from the refreshed plan.
   - **Implementation Evidence table** initialized empty. It is populated only from completed or partially completed Phase 2 Implementation Reports.
   - **Phase Status**: mark Phase 1 as `done` only when every current target repository has its required Phase 1 setup and backlog link status recorded and verified. Otherwise mark it `partial` or `blocked`. In the Notes column, summarize reconciliation counts and evidence.
   - If `<framework-session-path>/sdd-state.yml` exists, include `artifacts.code_journal: code.md` in the proposed state update.

   *Why*: The journal is the checkpoint for re-entry and progress tracking.

9. **Pre-Phase-2 gate**: Before starting Phase 2, assert that every current target repository has its required Phase 1 setup. If not, stop before coding, keep Phase 1 at `partial` or `blocked`, and report the missing or blocked setup. Never mark Phase 1 `done` from context-only evidence such as known repos, approved SDD state, existing architecture context, local files, implementation evidence, or prior non-reconciled journal rows.

**Gate checklist**:
- [ ] If no target repositories were found, the process has been stopped and reported.
- [ ] When `delivery_mode = github-delivery`, one GitHub issue exists per affected repository, containing only that repo's tasks and technical validation gates copied verbatim from the tech plan — or, when no tech plan exists, a faithful description of the requested change with no synthesized Definition of Done.
- [ ] Every per-repo issue is a coder-created task issue, never an adopted backlog user-story projection; no `kind/story` issue was reused, edited, closed, or PR-linked, including in the app/API-first repo.
- [ ] Every technical issue with a single resolved parent backlog issue is linked through GitHub sub-issues when possible using `gh issue edit <parent_issue_number> -R <parent_repo> --add-sub-issue <technical_issue_url>`; fallback references are recorded when native linking is unavailable.
- [ ] Every PR body contains a valid closing keyword for its same-repo technical issue, preferably `Closes #<technical_issue_number>`, and does not use weak references such as `Related to #<technical_issue_number>` for that technical issue.
- [ ] No PR body uses closing keywords for parent backlog/user-story issues.
- [ ] When `delivery_mode = github-delivery`, each issue is either newly created or reconciled with the current tech plan (body matches and `kind/*` label is present and valid).
- [ ] When the journal recorded pre-existing issues/branches/PRs, those exact artifacts were reused; no duplicates were created.
- [ ] When `delivery_mode = local-only`, each current target repository has a verified local path and working branch, and `Issue` / `PR` are explicitly recorded as `n/a`.
- [ ] The per-repository execution mapping is complete and verified for every current target repository.
- [ ] The progress journal exists at `<framework-session-path>/code.md` with all current repos, branches, tasks, statuses, backlog link statuses, and reconciliation evidence populated (the local checkout path is runtime-only and not stored in the journal). GitHub issue/PR fields may be `n/a` in `local-only`.
- [ ] Phase 1 is marked `done` only when all current target repositories have their required Phase 1 setup; otherwise it is `partial` or `blocked` and the workflow stops before Phase 2.
- [ ] No production code has been read, written, or scanned at this point — Phase 1 only sets up delivery context and the journal.
