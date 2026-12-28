---
name: crm-ui-kit-full-component
description: End-to-end scaffolding of a brand-new crm-react-ui-kit component — orchestrates source files, unit tests, Playwright e2e visual tests, and Storybook stories, then wires the component into package.json exports. Use when asked to "create a full component", "add a new component end to end", or to bootstrap everything (component + tests + e2e + stories) in one go.
---

# Full Component Creation (End-to-End)

This is a meta-skill that delegates to four specialized skills in a strict order. Read each sub-skill in turn — do NOT inline its instructions here.

> **Monorepo:** the library is the **`packages/ui-kit`** workspace (`@kommo-crm/crm-react-ui-kit`); the Storybook app is `packages/storybook`. All component files (source + `__tests__/` + `__stories__/` + `__image_snapshots__/`) stay co-located under `packages/ui-kit/src/components/<Name>/`. Every `src/...` path below is relative to `packages/ui-kit/`, and every `yarn` script in Phases 2/5/6 must run **from `packages/ui-kit/`** (or via `yarn workspace @kommo-crm/crm-react-ui-kit <script>` / `turbo run <task>` from the repo root). Source imports use the `@ui-kit/*` alias — not the old bare `src/...` prefix.

## Self-Contained Workflow (MANDATORY — read first)

Together with the rules, these skills are intentionally self-contained. They encode every convention you need: file layout, naming, theming, templates for `.tsx`/`.props.ts`/`.themes.ts`/`.module.css`/`index.ts`, unit-test patterns, e2e cartesian patterns, Storybook stories, and `package.json` wiring.

When you receive a task that activates this skill:

1. **Do NOT explore the codebase to "learn conventions".** All conventions are in the sub-skills and in the [rules](../../rules/).
2. **Do NOT read `packages/ui-kit/src/components/Spinner/`, `.../Text/`, `.../Button/`, etc. up-front.** They are NOT prerequisites. Templates in the sub-skills are the source of truth.
3. **Do NOT read `packages/ui-kit/package.json`, `tsconfig.json`, `packages/ui-kit/jest.config.ts`, `packages/ui-kit/playwright-ct.config.ts`, Storybook config, or any other infrastructure file** before producing the component. The sub-skills tell you exactly what to add to `packages/ui-kit/package.json` in Phase 5; you only need to read it AT THAT MOMENT, not before.
4. **Read lazily, just before each phase:** the sub-skill of the phase and the rules that `AGENTS.md` lists for the files you are about to write. Phase 1 also needs `packages/ui-kit/src/stylesheets/theme.css` to choose the palette variables.
5. **You MAY consult a reference component file ONLY IF** a template in a sub-skill explicitly says "see `packages/ui-kit/src/components/X/...` for an example of Y" AND the user's request needs that specific edge case. Even then, read ONE file, not a directory tour.
6. **If something is unknown, ASK the user — do NOT explore the project to infer it.** The Phase 0 questionnaire below is the contract.

Violation symptom (DO NOT do this): launching a `generalPurpose` / `explore` subagent at the start of the task to "study the project structure" or "understand existing components". If you find yourself about to do this — STOP and re-read this section.

## Phase Order (MANDATORY)

```
Task Progress:
- [ ] Phase 0: Discovery & confirmation
- [ ] Phase 1: Component source files          → crm-ui-kit-component
- [ ] Phase 2: Unit tests                       → crm-ui-kit-unit-test
- [ ] Phase 3: Storybook stories + MDX          → crm-ui-kit-stories
- [ ] Phase 4: Playwright e2e + playground      → crm-ui-kit-e2e-test
- [ ] Phase 5: Wire into package.json
- [ ] Phase 6: Lint + unit tests + snapshots
```

Phases 2–4 can be executed in parallel only if you have already completed Phase 1 — they all depend on the public API exposed by `index.ts`.

## Phase 0 — Inputs

Determine the component's parameters from the user's message. Do NOT open any file to guess them.

| Input              | Required | Example values                                     |
| ------------------ | -------- | -------------------------------------------------- |
| Component name     | yes      | `Badge`, `Tooltip`, `Avatar`                       |
| Root HTML tag      | yes      | `span`, `div`, `button`, `input`                   |
| Component category | yes      | `display` \| `form-control` \| `composite`         |
| Theme presets      | yes      | `[Primary]`, `[Primary, Secondary, DangerPrimary]` |
| Behavioral props   | yes      | `[isDisabled]`, `[isInvalid, isChecked]`, `[]`     |
| Storybook section  | yes      | `Components` \| `Typography`                       |

### When to infer defaults (no confirmation needed)

If the component name clearly maps to one of these categories, **infer all defaults and proceed directly to Phase 1 without asking**:

- Display-like names (`Badge`, `Tag`, `Avatar`, `Chip`, `Label`, `Dot`) → `category: display`, `tag: span`, presets: `[Primary, Secondary]`, props: `[]`, section: `Components`.
- Control-like names (`Toggle`, `Radio`, `Switch`) → `category: form-control`, `tag: input`, presets: `[Primary]`, props: `[isDisabled, isInvalid]`, section: `Components`.
- Action-like names (`Button`, `IconButton`) → `category: composite`, `tag: button`, presets: `[Primary, Secondary]`, props: `[isDisabled, isLoading]`, section: `Components`.

Announce the inferred defaults in one sentence at the start, then immediately begin Phase 1.

### When to ask

Ask the user (one message, all questions at once) ONLY if:

- The name is ambiguous (e.g. "Indicator" could be display OR form-control).
- The user explicitly specified something that contradicts the defaults table.
- The component needs a non-standard HTML tag that can't be inferred from the name.

Do NOT open files while waiting for the user's answer.

## Phase 1 — Component source

Read `crm-ui-kit-component/SKILL.md` and produce:

```
packages/ui-kit/src/components/<Name>/
├── index.ts
├── <Name>.tsx
├── <Name>.props.ts
├── <Name>.themes.ts
└── <Name>.module.css
```

Do NOT run `yarn lint` here. Lint is deferred to Phase 6 (right before snapshot generation) so it runs ONCE against the full set of files — source, tests, stories, e2e, `package.json` — and you fix every prettier/eslint violation in a single pass instead of playing whack-a-mole between phases.

## Phases 2–4 — Tests + Stories (run in parallel)

After Phase 1, **read all three sub-skills in a single parallel batch**, then **write all three file groups in parallel** (they only depend on the `index.ts` public API, not on each other):

**Read in parallel:**

- `crm-ui-kit-unit-test/SKILL.md`
- `crm-ui-kit-stories/SKILL.md`
- `crm-ui-kit-e2e-test/SKILL.md`

**Phase 2 — Unit tests** — produce `packages/ui-kit/src/components/<Name>/__tests__/<Name>.test.tsx`.
Run `yarn test <Name>` from `packages/ui-kit/` — fix failures before Phase 5.

**Phase 3 — Storybook stories** — produce (co-located in ui-kit, NOT in packages/storybook):

```
packages/ui-kit/src/components/<Name>/__stories__/
├── <Name>.stories.tsx
├── <Name>.mdx
└── Themes.mdx
```

Each `!dev`-tagged per-theme story must exist for every entry in `Themes.mdx`.

**Phase 4 — E2E visual tests** — produce:

```
packages/ui-kit/src/components/<Name>/__tests__/
├── <Name>.e2e-playground.tsx
└── <Name>.e2e.test.tsx
```

One playground wrapper per theme preset.

## Phase 5 — Package wiring

Read `packages/ui-kit/package.json` ONCE, then make ALL three changes in a single editing session (do not re-read between edits — a formatter runs on save and will reject a stale edit). Build-output paths are still `./dist/...` (unchanged by the monorepo move):

1. `exports` — add component entry:

   ```json
   "./<Name>": "./dist/components/<Name>/index.js",
   ```

2. `exports` — add CSS entry in the assets block:

   ```json
   "./assets/<Name>.css": "./dist/assets/<Name>.css",
   ```

3. `typesVersions["*"]` — add types entry:

   ```json
   "<Name>": ["./dist/components/<Name>/index.d.ts"]
   ```

Put each new entry first in its list. Leave `version` as it is: it changes in a release.

Do NOT run `yarn lint` or `yarn test` here — both are part of Phase 6.

## Phase 6 — Lint, tests, and snapshots

> **Requires Docker.** The snapshot command spins up containers defined in `packages/ui-kit/docker-compose.yml` to run Playwright. Make sure Docker is running before executing.

Run, in order, **from `packages/ui-kit/`** (there is NO `lint:fix` script — `yarn eslint` is `eslint --quiet`, so append `--fix` to autofix):

```bash
yarn eslint --fix src/                       # autofix prettier/eslint violations under src/, report the rest
yarn tslint                                  # type-check (tsc --noEmit: sources, tests and stories)
yarn test                                    # all unit tests
yarn test:e2e:update-snapshots -g "<Name>"   # visual snapshots in Docker
```

`yarn eslint --fix src/` autofixes every prettier/trailing-comma violation the templates produce AND exits non-zero on any remaining (non-autofixable) eslint error, so a clean exit proves eslint is green. It does NOT run `tslint`, so follow up with `yarn tslint` separately for the type check. (`yarn lint` runs `eslint src/`, Stylelint on the CSS modules and `tslint` concurrently with no autofix — use it as a final verification, not for fixing.)

Fix every lint / test error before starting the Docker snapshot run — lint failures there are cheap to resolve, and Docker setup takes minutes.

### If snapshot generation fails

1. **First response:** clear the stale Docker volumes and retry. There is no dedicated cache-clear script; from `packages/ui-kit/` run `rm -rf playwright/.cache` (the component-test bundle of this checkout) and `docker compose --env-file=./.env.docker down -v` (removes the `node_modules_cache`, etc. named volumes for this compose project), then re-run `yarn test:e2e:update-snapshots -g "<Name>"`. Stale volumes hold onto old bundler state that references files that no longer exist — clearing them resolves most transient failures (`vite-plugin-svgr` pointing at a deleted asset, `unexpected EOF`, etc.) without any code investigation.
2. **Only if the retry still fails**, investigate the actual error (grep the repo for the missing import, check recent changes to `packages/ui-kit/playwright/`, `packages/storybook/`, or `packages/ui-kit/src/tests/e2e/`).

Do NOT jump straight to grepping the codebase on the first failure — Docker cache staleness is by far the most likely cause and the fix is a single command.

**Use `-g`, NOT `--grep`.** `packages/ui-kit/scripts/generate_env.docker.sh` parses only `-g` — `--grep` is silently dropped and the run fans out to the full suite, which can abort with `unexpected EOF` partway and leave orphan PNGs for `<Name>` behind.

After the run, verify the snapshot set is COMPLETE:

```
expected = (number of tests) × (appearances: 2) × (browser projects that are not skipped)
```

A component snapshotted on the web platform only runs in 3 projects, one with platform-specific rendering in all 5. For a display component with Primary + Secondary themes on the web platform that's `2 × 2 × 3 = 12` PNGs under `packages/ui-kit/src/components/<Name>/__image_snapshots__/`. If the count is lower, you have orphans from an aborted run — delete the whole `__image_snapshots__/` directory for `<Name>` and re-run the command, rather than committing a partial set.

Commit BOTH the source AND the snapshot files together in the same commit so reviewers can validate visually.

## Reference layouts (FALLBACK ONLY — do NOT read up-front)

The templates in the sub-skills already cover every standard component shape. The list below is a fallback for ONE specific situation: a sub-skill template explicitly points you to `packages/ui-kit/src/components/<X>/` for an edge case (e.g. "see Button for a focus-visible theme key"). Only then, read that ONE file. Never tour these directories proactively, never read more than the single file that the template referenced.

| Reference                                  | Read it ONLY if the template calls it out for…  |
| ------------------------------------------ | ----------------------------------------------- |
| `packages/ui-kit/src/components/Spinner/`  | Absolute-positioned content needing a wrapper   |
| `packages/ui-kit/src/components/Text/`     | Ellipsis / line-clamp behavior                  |
| `packages/ui-kit/src/components/Switcher/` | `Label` sub-component split for form controls   |
| `packages/ui-kit/src/components/Checkbox/` | Invalid state combined with controlled toggling |
| `packages/ui-kit/src/components/Button/`   | Internal hooks, ref-driven state, icon slots    |

## Final checklist

```
- [ ] All 5 source files created and `yarn lint`-clean (eslint + stylelint + tslint)
- [ ] Unit tests cover handlers + state-transition props
- [ ] Stories include Default + variant stories + per-theme !dev stories
- [ ] <Name>.mdx and Themes.mdx render correctly
- [ ] Playground wraps every theme preset
- [ ] e2e cartesian covers behavioral props (no theme axis there)
- [ ] packages/ui-kit/package.json exports + typesVersions updated
- [ ] yarn lint passes (run from packages/ui-kit)
- [ ] yarn test passes (run from packages/ui-kit)
- [ ] Snapshot count matches `tests × appearances × browser projects` — no orphans from an aborted run
```

## Anti-Patterns

- Do NOT inline the body of the sub-skills — they evolve independently. Always read them fresh.
- Do NOT explore the codebase before Phase 1. The sub-skills are self-contained. See "Self-Contained Workflow" at the top.
- Do NOT launch an `explore` / `generalPurpose` subagent to "understand the project". The skill IS the source of truth.
- Do NOT read files other than the sub-skills, the rules and `theme.css` until a phase explicitly requires it (e.g. `package.json` in Phase 5).
- Do NOT skip Phase 5 — without it the component is invisible to consumers.
- Do NOT generate snapshots before all four file groups are in place; rerunning is cheap, but missing playground variants produces orphan snapshots.
- Do NOT commit snapshots without their producing source files (and vice versa).
