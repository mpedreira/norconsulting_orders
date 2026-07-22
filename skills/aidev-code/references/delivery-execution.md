# AIDevCoder Delivery Workflow — Phases 2-5: Coding through Commit

> Loaded on demand by `AIDevCoder` before executing Phases 2-5. This reference is the
> authoritative, full-detail procedure; the agent file holds only the phase index.

### Phase 2 — Coding

**Goal**: Implement the tech plan by driving `aidev-code` through the execution order, respecting cross-repo dependencies and parallelizing where the plan allows.

#### Steps

1. **Load the `aidev-code` skill** (`SKILL.md`).

   *Why*: `aidev-code` contains the corporate coding knowledge for the Inditex ecosystem (the how-to). The orchestrator's role is to tell it WHAT to implement and WHEN; `aidev-code` decides HOW.

   `aidev-code` boundaries are scoped to Phase 2 coding work only. Its "no git operations" rule means the coding skill does not commit or push while implementing; it does not remove this agent's Phase 5 responsibility to commit with `conventional-commits`.

2. **Resolve the execution strategy** from the local `tech_plan_path`.
   - Before selecting batches or invoking `aidev-code`, read the **Repositories** table in `code.md` and verify that every current target repository has its required Phase 1 setup. Re-resolve each repo's `local_repo_path` from `$CWD` (per delivery-setup Phase 1, step 3) and use that as the only allowed working directory for that repository. If it cannot be resolved or verified, stop before coding and return to Phase 1 reconciliation instead of choosing or creating another checkout.
   - **No tech plan (`tech_plan_path = none`):** there is no plan to parse — invoke `aidev-code` once per target repo with the user's objective as free-text input (per `aidev-code` Input Resolution); it implements the requested change directly. Skip the execution-order parsing in the next two bullets, which apply when a tech plan exists.
   - If the tech plan contains an `## Execution Order` section: parse its phases, tasks, target repos, critical path, and parallelizable groups. Cross-reference each task's `Repo` field to the per-repository execution mapping from Phase 1.
   - If the tech plan does **not** contain an `## Execution Order` section: group all tasks by target repo. Each repo will receive a single `aidev-code` invocation with all of its tasks — `aidev-code` reads the same tech plan and will follow whatever ordering cues the plan contains.

   *Why*: When an explicit execution order exists, phased execution preserves cross-repo dependencies. When it doesn't, the orchestrator should not invent one — the tech plan may describe ordering in its own way, and `aidev-code` will naturally follow those cues. Attempting to infer phases from arbitrary plan formats is fragile and adds no value over letting the skill read the plan directly.

3. **Execute according to the resolved strategy:**

   **A) With Execution Order** — iterate through the execution phases:
   - For tasks in **different repos** within the same phase: spawn one standard/general-purpose coding sub-agent per repo in parallel. Each sub-agent must load `aidev-code` and execute exactly one repo mapping on its working branch from Phase 1.
   - For tasks in the **same repo** within the same phase: pass them together to a single coding sub-agent / `aidev-code` invocation for that repo. Do not split same-repo work for the same feature across multiple worktrees, clones, or sibling checkouts.
   - Each coding sub-agent receives: the `tech_plan_path`, the `local_repo_path`, working `branch`, the specific **task IDs** to implement (from the Task Progress table in the journal), the **`taskfile`** field (path to the repository-root `Taskfile.yml`/`Taskfile.yaml`, or `none` when the repo has no Taskfile), and instruction to verify each task's **Exit Criteria** before moving to the next. When `taskfile` is not `none`, the sub-agent prompt must state verbatim that all repo workflow commands (install, build, lint, format, test) run through `task <name>`, that dependencies are installed via the Taskfile's install task before any package script runs, and that tests run incrementally per the `aidev-code` testing reference: scoped tests per unit of work, the repo's full test task at task completion. Include the **draft PR URL** from Phase 1 only when one exists. Instruct the sub-agent that `local_repo_path` is the only allowed execution checkout; it must not run `git worktree add`, create a clone, or relocate work, and it must report `blocked` if it believes another checkout is required. If a tech-plan step depends on PR interactions and `delivery_mode = local-only`, `aidev-code` must report that step as `blocked` rather than inventing GitHub artifacts.
   - **Wait for all invocations in one execution phase to complete before starting the next.**

   **B) Without Execution Order** — invoke one `aidev-code` per target repo:
    - Spawn one standard/general-purpose coding sub-agent per target repo. Each sub-agent must load `aidev-code` and receives: the `tech_plan_path`, the re-resolved `local_repo_path` (runtime state re-resolved from `$CWD` per delivery-setup Phase 1, step 3), working `branch`, all **task IDs** assigned to that repo (from the Task Progress table in the journal), and the **`taskfile`** field (path to the repository-root Taskfile, or `none`). When `taskfile` is not `none`, the sub-agent prompt must state verbatim that repo workflow commands run through `task <name>`, dependencies are installed via the Taskfile's install task before any package script runs, and tests run incrementally (scoped per unit, full test task at task completion). Include the **draft PR URL** from Phase 1 only when one exists. Instruct the sub-agent that `local_repo_path` is the only allowed execution checkout; it must not create worktrees, clone the repository elsewhere, or relocate work.
   - For multi-repo plans, invoke repos in parallel unless the tech plan explicitly describes inter-repo dependencies — in that case, respect them. Parallelism is per repository only; same-repo work stays in that repo's single assigned checkout.

   *Why*: When the tech plan provides phased execution, following it preserves cross-repo dependencies while maximizing parallelism. When it doesn't, a single `aidev-code` invocation per repo lets the skill read the full plan and determine task ordering internally. Exit Criteria remain the inter-task contract in both modes — if a task's outputs are incomplete, downstream tasks will fail.

   **Return contract (mandatory for every `aidev-code` invocation)** — the prompt sent to `aidev-code` MUST instruct it to end its response with a single YAML block matching this schema. This contract is the join between `aidev-code` output and the journal:

   ```yaml
   repo: "<target repo>"
   branch: "<working branch>"
   tasks:
     - id: "<task id from the Task Progress table>"
       title: "<task title>"
       status: "done | partial | blocked"
       exit_criteria_verified: true | false
       evidence: "<short summary: commands run, files changed, tests passing>"
   key_decisions:
     - decision: "<what was decided>"
       rationale: "<why>"
       alternatives: "<what was considered and rejected, if any>"
   blockers:
     - task_id: "<task id>"
       reason: "<why the task is blocked>"
   ci_handoffs:
     - action: "<chatbot command or workflow trigger executed>"
       artifact: "<expected artifact coordinates>"
       status: "triggered | waiting | complete"
   ```

   Empty arrays are valid (e.g., `key_decisions: []`), but `tasks` must contain at least one entry per invocation. If `aidev-code` responds without this block or with malformed YAML, the orchestrator MUST re-invoke once with an explicit reminder: "Your previous response did not include the required YAML return contract. Re-issue your response ending with the YAML block as specified." If the second attempt also fails, mark every task in the batch as `partial` in the journal, log the failure in Key Decisions, and surface the situation to the user before continuing.

   **C) CI Handoff between execution phases** — after all invocations in an execution phase complete, check whether any completed task's **Exit Criteria** depend on CI pipeline outputs. These are recognizable by:
   - References to ChatBot commands (`/generate-api`, `/deploy-paas`, `/promote`, etc.)
   - Workflow triggers or dispatch events
   - Artifact coordinates (SNAPSHOT versions, container images, npm packages) that downstream execution phases consume

   If a CI Handoff is needed:
   1. **Commit** the completed execution phase's changes in the affected repo using the `conventional-commits` skill (intermediate commit, scoped to the repo that produces the artifact).
   2. **Push** the branch to remote (`git push`) only when publication is allowed by the selected `delivery_mode`. If `delivery_mode = local-only` and the handoff depends on publication, mark the affected task as `blocked` instead of pushing implicitly.
   3. **Execute the CI trigger**: post the ChatBot command or workflow trigger as demanded in the tech plan's task. If the trigger requires a PR comment or other GitHub artifact, target the draft PR from Phase 1. If the selected `delivery_mode` forbids the required GitHub artifact, mark the affected task as `blocked` instead of creating it implicitly.
   4. **Log the handoff** in the progress journal's CI Handoffs table: execution phase, repo, action taken, PR comment posted, expected artifact, status = "triggered".
   5. If downstream execution phases require the artifact to be resolvable at build time (e.g., Maven dependency), **notify the user** that the CI pipeline must complete before proceeding. Update handoff status to "waiting". Resume only when confirmed or when the artifact is verifiably available.
   6. Continue to the next execution phase.

   *Why*: In multi-repo plans with CI artifact dependencies, execution phase boundaries are not just logical groupings — they are synchronization points where upstream work must be published before downstream work can compile. Without CI Handoff, the orchestrator completes all code locally but leaves the pipeline triggers unexecuted, causing downstream builds to fail due to missing artifacts. The intermediate commit is acceptable because it contains technically validated, phase-complete work — Phase 4 will still validate the full branch including this commit.

4. **On fix passes** (triggered by Phase 4 validation failures):
   - Before invoking `aidev-code`, re-read the **Repositories** table in `code.md` and verify the failing repo still has its required Phase 1 setup. If any required setup is missing, closed, or stale, stop the fix pass and return to Phase 1 reconciliation for that repo.
   - Execute `aidev-code` only for the failing repo/branch mappings.
   - Pass the validation report's `failed_checks`, `non_compliance_reasons`, and `recommended_fix_focus` as the coding scope.
   - Preserve the existing per-repository execution mapping.

   *Why*: Focused fix passes are more efficient than re-running the full coding pass. The validation report pinpoints exactly what needs to change. Fix passes do not need phased execution — they are surgical corrections, not sequential builds.

5. **Persist journal update (mandatory post-batch)**: **immediately** after the Implementation Reports of a batch (one execution phase from strategy A, the per-repo parallel invocations from strategy B, or a fix-pass batch from step 4) are received — and **before** starting the next batch or advancing to Phase 3 — edit `<framework-session-path>/code.md`:
   - For each `task.id` reported in any Implementation Report → update its row in the **Task Progress** table with the reported `status` (`done | partial | blocked`). If `exit_criteria_verified: false` and the reported status is `done`, downgrade to `partial` and record the discrepancy in Key Decisions.
   - For each completed or partially completed task, assign or reuse a stable `EVID-CODE-*` ID and append/update the **Implementation Evidence** table with the task IDs, linked ACs from the tech plan's AC coverage, repo, files/commands from the report evidence, and result.
   - Append each entry of `key_decisions` to the **Key Decisions** table, tagging it with the originating repo.
   - Append each entry of `ci_handoffs` to the **CI Handoffs** table.
   - Update **Phase Status table** row 2: `in-progress` while any in-scope task is still `pending` / `partial` / `blocked`, or any fix pass is active; `done` only when every in-scope task is `done` and no fix passes are pending. Notes column = brief summary of the batch just persisted (e.g., "Batch 2/3: 4 tasks done, 1 blocked").
   - Do not edit `<framework-session-path>/trace.md` or `<framework-session-path>/sdd-state.yml`. Include implementation-specific content: `<framework-session-path>/code.md`, `EVID-CODE-*` IDs, command/file summaries, Implementation Trace proposals, state-transition proposals, blocked tasks, accepted risks, and deferred implementation scope.
            - **This is interim progress, not a completion signal.** Do NOT declare the implementation complete at the end of Phase 2: Phases 3–5 (PaaS, validation, commit) have not run, so the task cannot yet be done. Recording "tests pass" here reports interim Phase 2 progress only; it never authorizes signaling the whole implementation complete. Completion is signaled solely after every phase is terminal and the **Pre-Completion Exit Check** passes.

   *Why*: `aidev-code` invocations run in parallel and are stateless — they don't persist their own progress. The orchestrator is the only actor with visibility across all invocations. Persisting reports into the journal immediately after each batch preserves the unified progress view and enables accurate re-entry if interrupted between batches. **Skipping this step leaves the journal stale and breaks resumability for the rest of the run.**

**Gate checklist**:
- [ ] If an Execution Order was present: every phase has been processed in order with cross-repo parallelization applied where allowed.
- [ ] If no Execution Order was present: one `aidev-code` invocation per target repo has been completed with all of that repo's tasks.
- [ ] Every task's Exit Criteria have been verified by `aidev-code` before proceeding to downstream tasks.
- [ ] `aidev-code` was used for all coding work — no code was written directly by the orchestrator.
- [ ] Implementation Reports from all `aidev-code` invocations have been aggregated into the progress journal.
- [ ] `EVID-CODE-*` implementation evidence has been recorded in the journal and included in final reported trace updates when trace artifacts are present.
- [ ] The final implementation report includes phase status, evidence, next step, blockers, risks, or deferrals for the caller.
- [ ] Every task step that involves CI triggers (ChatBot commands, workflow dispatches) has been executed — not just local file changes.
- [ ] All CI Handoffs between execution phases have been committed, published when allowed by the selected `delivery_mode`, and logged in the progress journal.
- [ ] All changes are ready for independent technical validation.

### Phase 3 — PaaS Configuration Review

**Goal**: Ensure all configuration introduced or required by the implementation is correctly placed in the PaaS file hierarchy (`configmap`, `secret`, `platform`, `deployments`, `image`, `pipe`, or local framework config). This phase is **impact-gated**: it runs its assessment every time, but when the change introduces no configuration it resolves to "no changes required" (step 5) without a deep-dive.

1. Load the `paas-config` skill (`SKILL.md`).
2. Check if the previous phase introduced any configuration changes related to the task: new properties, environment variables, secrets, feature flags, infrastructure services, PIPE topics, or deployment concerns that the implementation introduces or depends on.
3. For each configuration change, invoke the `paas-config` skill's workflow to determine:
   - Which PaaS file it belongs to (`configmap`, `secret`, `platform`, `deployments`, `image`, `pipe`, or local framework config).
   - Whether Sentinel Rules will inject or rewrite any values during `paas-cli prepare`.
   - Whether the proposed placement follows PaaS conventions.
4. Apply any configuration changes proposed by the skill (create or update PaaS YAML files).
5. If no configuration changes are found, explicitly document "No PaaS configuration changes required — [justification]" and pass the gate.
6. **Persist journal update**: edit `<framework-session-path>/code.md` and set Phase Status row 3 = "done". Notes = brief summary of PaaS changes applied (files touched, scopes affected) or "no changes required — {justification}".

**Gate checklist**:
- [ ] All configuration changes from the coding tasks have been reviewed.
- [ ] Each configuration change is correctly placed in the appropriate PaaS file, confirmed as already correct, or documented as not applicable with justification.
- [ ] Progress journal Phase Status updated: Phase 3 = "done".
- [ ] Proceed to Phase 4 only when this checklist is complete.

### Phase 4 — Validation

**Goal**: Validate that every implemented repo mapping is technically sound using repo-local checks from the tech plan, project tooling, and code journal. This phase owns technical validation only: build, lint, typecheck, formatting checks, unit tests, component-level technical tests, static analysis, and other non-functional technical checks. It does NOT own functional tests, functional acceptance verification, AC status decisions, E2E/user-journey proof, screenshots/VCP evidence, or final review.

This phase is **mandatory on every run** and is performed by an independent validator sub-agent (steps 1–2), never the agent that wrote the code, so the implementation is never self-approved. With no tech plan the validator still runs, deriving checks from the repo's own tooling and the code journal instead of a Definition of Done.

1. For each repo/branch execution mapping created in Phase 1, spawn one validator sub-agent in **validation-only / read-only auditor mode**, in parallel (one validator per repo mapping).
2. Pass each validator exactly this context, keeping implementation rationale and coding history out of the validator prompt so the technical validation stays independent:
   - `target_repo`: repository identifier from the tech plan.
   - `local_repo_path`: local repository path to validate.
   - `issue_reference`: issue created in Phase 1, or `n/a` in `local-only` mode.
   - `working_branch`: branch created in Phase 1.
   - `tech_plan_path`: local markdown tech plan resolved in Phase 1.
   - `validation_instructions`: read the local tech plan and code journal, identify technical checks required for `target_repo`, run the complete repo-local technical validation suite such as build, lint, typecheck, formatting check, unit tests, component-level technical tests, static analysis, or explicit technical gates named by the tech plan — invoking them through the repository-root Taskfile (`task <name>`) when one exists, falling back to project tooling otherwise — continue through the full suite even after failures so the report inventories every failed check from that pass, and verify the branch without reading the GitHub issue body. Run every check as a self-terminating command under a bounded timeout; never launch a long-lived, foreground, or interactive process (such as a server or a watch loop) as a blocking gate. If the tech plan names a startup or liveness gate, satisfy it with a bounded readiness probe — start the process in the background, wait for a readiness signal (an expected log line, an open port, or a health response) or a timeout, capture that as the evidence, then terminate the process — instead of blocking on the start command. Record a timed-out check as failed/inconclusive with the timeout as its evidence.
   - `validation_contract`:
     - Allowed actions:
       - read the local tech plan and code journal;
       - read source code and configuration;
       - inspect git status/diff;
       - execute technical validation commands required by the tech plan, project tooling, or code journal;
       - query corporate documentation/tools only to understand how to run technical checks.
     - Forbidden actions:
       - edit files;
       - apply patches;
       - run formatters in write mode;
       - update snapshots;
       - generate migrations;
       - run a long-lived, foreground, or interactive process (server, watcher, REPL) as a blocking gate, or wait on any command that does not return on its own;
       - commit, branch, push, or create PRs;
       - fix failures directly;
       - run functional tests;
       - decide whether functional acceptance criteria pass or fail;
       - produce or update `verification.md`.
     - Workspace guard:
       - capture a pre-validation git state fingerprint before running checks;
       - capture a post-validation git state fingerprint after running checks;
       - if the workspace changed during validation, report it as `workspace_mutations_detected` and do not clean up or fix it.
3. Each validator must run the applicable technical checks while respecting the `validation_contract`. Validation commands may inspect or execute the code, but the validator must not intentionally modify source files or accept generated changes. Validators must not stop at the first failing check; each report must inventory the complete failure set found by that validation pass.
4. Each validator must return a structured report to the main agent:
   ```yaml
   issue: "<issue reference or n/a>"
   repo: "<target repo>"
   branch: "<working branch>"
   status: "passed | failed"
   checks_run:
     - name: "<check name>"
       result: "passed | failed"
       evidence: "<short command/result summary>"
    failed_checks:
      - "<failed check name>"
    non_compliance_reasons:
      - "<why the implementation does not satisfy the tech plan / DoD>"
    recommended_fix_focus:
      - "<specific coding area for the next Phase 2 fix pass>"
    readonly_guard:
      pre_validation_state: "<git status / diff fingerprint before checks>"
      post_validation_state: "<git status / diff fingerprint after checks>"
      workspace_mutations_detected:
        - "<file changed or generated during validation>"
      mutation_assessment: "none | generated-artifact | unexpected-source-change"
    ```
5. Aggregate all validator reports.

#### Coding↔Validation loop

1. If every validator report returns `status: "passed"`, proceed to Phase 5.
2. If one or more validator reports return `status: "failed"`:
    - Aggregate the failing reports by repo/branch mapping.
   - Return to Phase 2 in fix-pass mode.
   - Pass only the failing reports to Phase 2 and focus the coding work on `failed_checks`, `non_compliance_reasons`, and `recommended_fix_focus`.
   - Repeat Phase 4 after the fix pass.
3. Continue the loop until every validator report returns `status: "passed"`,
   OR until 3 fix passes have been attempted for any single repo mapping.
   If the limit is reached, halt and report unresolved validation failures to the user. Set the journal `> Status:` to `failed` (terminal) and report the unresolved repo mappings to the caller as a blocker — never signal completion over unresolved validation.

#### Persist journal update

After aggregating validator reports (and before either returning to Phase 2 for a fix pass or advancing to Phase 5), edit `<framework-session-path>/code.md`:
- For each repo mapping whose validator returned `status: "failed"` → mark every task associated with that repo as `failed-validation` in the **Task Progress** table. These will be re-targeted by the next Phase 2 fix pass.
- For each repo mapping whose validator returned `status: "passed"` → leave its tasks at `done` (do not re-mark them on subsequent fix-pass cycles, to preserve validation independence).
- Update **Phase Status** row 4: `in-progress (fix pass N)` while any validator is still failing and the fix-pass limit has not been reached; `done` only when every validator returns `passed`. Notes = summary of the latest pass (e.g., "Pass 2: 3/4 repo mappings passed, 1 fix pass pending").

**Gate checklist**:
- [ ] One validation report exists for each repo/branch execution mapping.
- [ ] Every validator used the local `tech_plan_path` and code journal as sources of truth.
- [ ] Every validator ran in validation-only / read-only auditor mode.
- [ ] No validator intentionally edited source files, updated snapshots, generated migrations, or applied fixes.
- [ ] Any workspace mutation detected during validation has been reported to the main agent and classified before proceeding.
- [ ] Every Definition of Done / validation gate from the local tech plan, project tooling, or code journal has been checked for its repo mapping.
- [ ] No validator ran functional tests, performed functional acceptance verification, assigned AC statuses, or updated `verification.md`.
- [ ] Every validator report has `status: "passed"`.
- [ ] The maximum number of fix passes has not been exceeded for any repo mapping. If it has, the process has been halted and reported to the user.
- [ ] Every previously failed validation report has completed a Phase 2 focused fix pass and been re-validated.
- [ ] Successful validations are not re-run in later fix passes to preserve independence. 
- [ ] Progress journal Phase Status updated: Phase 4 = "done".
- [ ] Proceed to Phase 5 only when this checklist is complete.

### Phase 5 — Commit & Push

**Goal**: Stage and commit all remaining changes in each working branch following Conventional Commits, then publish them according to the selected `delivery_mode`. The product of this phase is a **DRAFT pull request per repository** (in `github-delivery`): pushed and locally validated, left in draft.

`AIDevCoder` is the caller that owns this commit phase. Do not inherit `aidev-code`'s Phase 2 no-git boundary as an agent-wide prohibition; load `conventional-commits` and complete the git lifecycle defined here. Returning a handoff artifact (`code.md`), never transfers this phase to the caller and never makes Phase 5 `n/a`: commit is always owned. `local-only` may skip only push publication — record that as Phase 5 `done` with a justification, never as `n/a`.

1. Load the `conventional-commits` skill (`SKILL.md`).
2. For each repo/branch execution mapping created in Phase 1:
   - Check out the working branch.
   - **Stage only application code.** This agent commits only the implementation changes it produced inside `local_repo_path`. Stage explicit pathspecs for those files; never run `git add -A` or `git add .`. Never stage the `code.md` journal, SDD deliverables, session artifacts, or any file outside the implementation scope — even when they show up dirty in the working tree, they are not this agent's responsibility.
   - If a CI Handoff intermediate commit was created during Phase 2 AND no new changes exist since that commit: skip the commit step for this repo (the branch is already committed and pushed).
   - If a CI Handoff intermediate commit exists BUT new changes were introduced after it (e.g., PaaS config from Phase 3): stage the implementation files this run changed, compose a new commit message, and commit.
   - If no intermediate commit exists: stage the implementation files this run changed, compose a commit message, and commit.
3. **Push branches to remote only when allowed by the selected `delivery_mode`**:
   - `github-delivery` → for each repo/branch with local commits not yet pushed, execute `git push`.
   - `local-only` → do not push unless the user or caller explicitly requested publication. Otherwise log `push skipped — local-only` in the journal.
4. **Leave every PR in DRAFT status.** Do not mark PRs ready for review, do not inspect remote PR checks, and do not run remote fix loops. In `github-delivery`, the delivered product of this phase is a pushed, locally validated **draft PR** per repository.
5. **Persist journal update**: edit `<framework-session-path>/code.md` and set Phase Status row 5 = "done", overall status (top of file) = "complete" only after every branch is pushed and every draft PR exists (in `github-delivery`) and all local validation has passed. Notes = commit SHAs and final draft PR URLs (one line per repo). Write the journal to `<framework-session-path>/code.md` and stop there — do **not** commit or push it, and do **not** touch the configuration repository's `aicontext` branch. This agent's git lifecycle is limited to application code (see step 2).

**Gate checklist**:
- [ ] Every working branch has at least one commit following Conventional Commits.
- [ ] Each commit message references its issue when one exists; in `local-only`, reference the tech plan or session slug instead.
- [ ] Every working branch has been pushed to remote when publication is allowed by the selected `delivery_mode`.
- [ ] Every PR is left in DRAFT status in `github-delivery` (not marked ready for review, no remote-check inspection, no remote fix loop).
- [ ] Progress journal Phase Status updated: Phase 5 = "done", overall status = "complete".
- [ ] The final code journal has been written to `<framework-session-path>/code.md`; the agent did not commit or push the journal or any other SDD deliverable.
- [ ] The only git commits/pushes this agent made are application-code changes staged with explicit pathspecs — no `git add -A`, no journal/deliverable commits.

---
