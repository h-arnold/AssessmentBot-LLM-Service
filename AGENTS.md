# Agent Instructions — Core Contract

This document defines cross-component rules for the AssessmentBot-LLM-Service codebase.
For implementation detail, always load the relevant subagent instructions from `.opencode/agents/` first.

**IMPORTANT: This project uses British English. Ensure all code, comments, documentation, and commit messages use British English spellings (e.g., 'authorise', 'colour', 'centre').**
**IMPORTANT: Do not disable or override any quality gate (including linter rules) without explicit authorisation.**

## 1. Core Principles

Adhere to these principles in all contributions:

1. **KISS**: Implement the simplest working solution. No speculative abstraction.
2. **No scope creep**: Only fulfil the explicit request. No speculative expansions.
3. **Fail fast and loudly**: Never hide errors behind catch-and-ignore logic.
4. **British English** in all comments, docs, and user-facing text.
5. **Reuse existing modules/utilities** before creating new abstractions.
6. **No defaults unless instructed**: Do not introduce default values unless explicitly requested.
7. **Keep changes minimal, localised, and consistent** with existing patterns.
8. **Never disable lint rules** without express permission. If a rule triggers cascading failures, stop and ask.
9. **Never push commits that fail pre-commit hooks** (lint, type-check, tests). Do not use `--no-verify`.
10. **No `console.*`**: Use NestJS `Logger` from `@nestjs/common` for all logging.
11. **Security First**: Validate all inputs with Zod, sanitise outputs, manage secrets via environment variables.
12. **Documentation**: Maintain clear JSDoc for public methods/classes. Keep Swagger docs up-to-date.

## 2. Tech Stack & Key Libraries

- **Runtime**: Node.js in a Docker container (`node:24-alpine`).
- **Language**: TypeScript (ES2024, strict mode).
- **Framework**: NestJS (modules, controllers, services, decorators).
- **Authentication**: Passport.js (`passport-http-bearer` for API keys).
- **Validation**: Zod for all DTOs and environment variables.
- **Testing**: Vitest (unit/integration), Vitest + Supertest (E2E).
- **LLM Integration**: Abstract `LlmService` base class + `GeminiService` implementation. `jsonrepair` for response parsing. Centralised errors at `src/common/errors/`.
- **ESM Compliance**: Native ESM (`"type": "module"`, `NodeNext` resolution). Relative imports use explicit `.js` extensions. JSON imports use `with { type: 'json' }`.
- **File Path Resolution**: Use `getCurrentDirname()` from `src/common/file-utilities.ts` — not `import.meta.url`.
- **Logging**: `nestjs-pino` configured globally in `app.module.ts`. Use `Logger` from `@nestjs/common` (not `PinoLogger` directly). Pattern: `private readonly logger = new Logger(ClassName.name)`.

## 3. Codebase Structure

```
src/
├── v1/assessor/     # Assessment creation endpoint (V1)
├── auth/            # API key auth strategy + guard
├── common/          # Shared utilities, filters, pipes, JSON parser
├── config/          # Zod-validated env config (no direct @nestjs/config)
├── llm/             # Abstract LlmService + Gemini implementation
├── prompt/          # Prompt template generation (PromptFactory, Prompt, MultiPartPrompt)
├── status/          # Health check endpoints
test/                # E2E tests (Supertest)
```

## 4. Delegation Protocol

Agent configuration files are defined in `.opencode/agents/`. Use the `task` tool to delegate focused work to sub-agents.

### 4.1 Mandatory Reading

Every subagent handoff **MUST** include a `Mandatory Reading` section listing mandatory files as `@`-prefixed worktree-relative paths (e.g. `@SPEC.md`, `@src/v1/assessor/assessor.service.ts`) — opencode injects the line-numbered contents of each `@path` token into the sub-agent's context automatically. Bare paths in prose are not injected; only `@path` tokens are, and they must not be immediately preceded by a word character or backtick.

**The `@` prefix is the delivery mechanism.** Injection puts the full contents of every listed file directly into the sub-agent's context before it starts work, so a sub-agent has provably received everything in `Mandatory Reading` without performing any read of its own. This is why:

- **Every file a sub-agent must read must be passed with the `@` prefix.** Never mention a mandatory file as a bare path, and never rely on the sub-agent to discover or read it later.
- **Do not ask sub-agents for `Files read` evidence.** There is no read-evidence gate: do not demand a list of files read, and do not return work to a sub-agent for omitting one. The injected `@path` contents _are_ the evidence.
- URLs are the exception — they are not injected, so pass them as plain text and let the sub-agent fetch them.

Sub-agents are stateless. Provide explicit context in prompts:

- relevant source snippets (as `@`-prefixed paths, not pasted contents)
- concrete requirements
- error/output details
- exact changes already made
- mandatory documentation that must be read for the task

- **What goes in**: `SPEC.md`, `ACTION_PLAN.md`, and every source/test file changed or read in the current scope, each as an `@`-prefixed path.
- **What stays out**: Do **not** include any `AGENTS.md` file (root or agent-specific) — these are auto-injected by OpenCode when the agent browses to the relevant directory. Do **not** include any `.opencode/agents/*.md` file for the same reason.
- **Prompt body rule**: Never paste full file contents into the prompt body. The prompt body should contain only instructions, acceptance criteria, and references. File contents are delivered via `@`-prefixed paths and injected automatically.
- **Pre-flight check**: Before issuing any `task` call, assemble the `Mandatory Reading` list. If it would be empty for a workflow handoff, **stop — do not send the call.**

### 4.2 Available Sub-Agents

| Sub-agent                 | Use for                                                 |
| ------------------------- | ------------------------------------------------------- |
| `implementation`          | Feature work, bug fixes, refactors                      |
| `testing-specialist`      | Test creation, debugging, coverage (Vitest + Supertest) |
| `code-reviewer`           | Code quality review, standards checks                   |
| `docs`                    | Documentation and JSDoc updates                         |
| `de-sloppification`       | Removing AI-slop, duplication, complexity               |
| `kif`                     | Menial exploration and simple tasks                     |
| `planner`                 | Create SPEC.md and ACTION_PLAN.md                       |
| `planner-reviewer`        | Impartial review of planning artefacts                  |
| `action-plan-implementer` | Orchestrate delivery against ACTION_PLAN.md             |

### 4.3 What to Delegate

Delegate **WHAT** needs to be accomplished and **WHICH CONSTRAINTS** apply, not **HOW** to do it. Subagents already contain their own methodology instructions.

### 4.4 Task-Specific Context Only

Only pass files directly related to the task at hand. Do **not** include documentation the subagent is already required to read per its own instructions (e.g., testing docs for Testing Specialist, module docs for Implementation, canonical policy docs).

### 4.5 No Subagent Session Resumption

Every subagent invocation starts with a **fresh context**. OpenCode offers no configuration option to disable `sessionID` resumption, so `.opencode/plugins/no-task-resume.ts` strips the `sessionID` argument (and removes it from the tool schema) for all agents, appending a notice to the tool result when it does so.

Consequences for orchestrators:

- Never pass `sessionID`; it will be stripped.
- Every handoff must be self-contained. Sub-agents are stateless, so restate all context the subagent needs as `@`-prefixed paths plus explicit requirements.
- Re-running a subagent means a brand new session, not a continuation. A prior `sessionID` in a tool result is a historical identifier only.

## 5. Agentic Workflow for Non-Trivial Changes

For non-trivial code changes (multi-file logic changes, behavioural changes, refactors, or risky fixes), follow this sequence:

1. **Plan** (if artefacts are missing): Delegate to `Planner` to produce `SPEC.md` and `ACTION_PLAN.md`; pass through `Planner Reviewer` after each draft.
2. **Test first**: Delegate to `Testing Specialist` to create failing tests that capture acceptance criteria.
3. **Implement**: Delegate to `Implementation` to make the tests pass.
4. **Review**: Submit the diff to `Code Reviewer`. If findings return, cycle back to the executing agent until clean.
5. **Document**: Delegate to `Docs` to update relevant developer documentation and JSDoc.
6. **Clean up**: Optionally delegate to `De-Sloppification` for a final slop pass.
7. **Commit**: Verify the full check set passes. Commit and push.

**E2E routing**: This project uses Vitest + Supertest for E2E. Delegate all E2E test work to `Testing Specialist` (not a separate agent).

**Full check set**: Before starting any non-trivial code or test work, record a baseline by running the full check set (see §9). After each red-green loop, refactor, or cleanup phase, run it again and compare. Never mark work complete while any check regresses against that baseline.

## 6. Policy Source-of-Truth Signposts

Detailed policy lives in dedicated docs. AGENTS files are routing signposts only:

- Environment configuration: `docs/configuration/environment.md`
- Code style: `docs/development/code-style.md`
- Testing: `docs/testing/README.md`, `docs/testing/PRACTICAL_GUIDE.md`, `docs/testing/E2E_GUIDE.md`
- LLM error handling: `docs/modules/llm.md`
- Prompt system: `docs/prompts/README.md`

If guidance appears in multiple places, update the canonical doc first, then keep AGENTS references brief.

## 7. Temporary Workspace Convention

All agents **must** use `.opencode/scratchpad/` as the temporary workspace for files that should not be tracked by git. Use this instead of `/tmp` or other system temp directories when writing ephemeral artefacts (e.g., diagnostic dumps, intermediate reports, exploration notes). This directory is covered by `.opencode/.gitignore` and will never be committed.

Do **not** write planning artefacts (`SPEC.md`, `ACTION_PLAN.md`) to scratchpad — those belong in the project root.

## 8. Ambiguity Rule

If a requirement or behaviour is ambiguous, state 1-2 concise assumptions and proceed with the simplest compliant implementation. Do not block on minor ambiguities.

## 9. Common Commands

- Build: `npm run build`
- Dev server: `npm run start:dev`
- Lint: `npm run lint`
- British English check: `npm run lint:british`
- Formatter: `npm run format`
- Unit/integration tests: `npm run test`
- E2E tests (mocked): `npm run test:e2e`
- E2E tests (live): `npm run test:e2e:live`

**The full check set** — every linter, the formatter, and every test suite except the live E2E suite:

```bash
npm run lint && npm run lint:british && npm run format && npm run build && npm run test && npm run test:e2e
```

`npm run test:e2e:live` is **excluded** because it calls real LLM endpoints and requires provider credentials. Run it only when the user explicitly asks for live verification.

## 10. Ignore Patterns

- `node_modules/**`
- `dist/**`
- `coverage/**`
- `*.log`
- `.env`
- `.test.env`
- `.env.local`
