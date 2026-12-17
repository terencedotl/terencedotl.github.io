# Agent Notes · From a Bot to a Full Agent

English · [简体中文](README_zh.md)

Build a Project Assistant in 24 Chinese-language HTML lessons. Each lesson includes step-by-step code, explanations, runnable examples with expected output, troubleshooting, and an independent variation lab. Study the language fundamentals in [TypeScript Startup](https://github.com/terencedotl/typescript-startup). This course assumes you know the syntax and focuses on building an agent.

## Read the course

Open [site/index.html](site/index.html) in a browser. The shared Material 3 Expressive reader presents all 24 lessons in seven modules, six reference guides, the getting-started guide, and advanced topics on Agent architecture and data structures. It preserves the program-flow diagrams, linked code, practice, quizzes and TypeScript/Python code-language controls. Expand a section to jump to a topic. Search with Cmd/Ctrl+Shift+F to open a passage or an example directly. Use Resume on the overview to return to your last unfinished reading position. Reading completion and quiz scores are local self-reports; verify implementations with terminal code checks. The course home redirects to the generated reader. Teaching files are content-only HTML fragments. For a local preview, run `pnpm dev`, open [the course](http://127.0.0.1:4173) and stop the server with Ctrl+C.

After Lesson 24, read [Enterprise Agent Architecture with Pi](site/index.html#unit-enterprise-agent-architecture) to explore how a hosted Agent platform handles session affinity, isolated tool execution, and recovery across workers.

## Run exercises

### Offline setup

1. Use Node.js 24.12 or later in the 24.x series and pnpm 11.19.0. Run `pnpm install --frozen-lockfile` in the course checkout. This also installs the shared template and checking tools. The first install may need network access for dependencies.
2. Follow Lesson 01 to create `src/agent/bot.ts` and `src/agent/cli.ts` in the exercise workspace. The course checkout is the default workspace. The supplied `../../support/model.mjs` import provides the optional live connection.
3. Run `pnpm cli --fake "hello"` in the exercise workspace. Expect `Fake reply: hello`. Keep `--fake` on offline commands. Omitting it selects a live model.
4. Run `pnpm lesson 01` from the course checkout. Run `pnpm validate` separately to check the published material in temporary directories. Neither check requires a model account.

### Optional AIGC-NEXUS exercise workspace

If you already use AIGC-NEXUS, keep your agent implementation and observation scripts in its `exercises/typescript-agent-notes` workspace. Run `pnpm install --frozen-lockfile` in the course checkout and in that exercise directory.

Create `~/.config/learning-workspaces/paths.json`. If `XDG_CONFIG_HOME` is set, place `learning-workspaces/paths.json` under it. Set `nexus` to the AIGC-NEXUS checkout and `typescriptAgentNotes` to this course checkout. Use absolute paths or paths relative to the configuration file. The Nexus CLI uses the course checkout to load the shared support modules. Without the `nexus` setting, the checks use this checkout’s `src/`.

Run lesson and stage checks, type checking, and builds from the course checkout.

```sh
pnpm examples 01
pnpm lesson 01
pnpm run stage chat
pnpm typecheck
pnpm build
```

When using Nexus, run `pnpm cli` from the exercise directory. Run example checks from this course checkout.

### Optional live connection in Lesson 20

1. Run `pnpm auth:login` to authorize the application in your browser. Use `pnpm auth:status` to inspect connection status.
2. Run `pnpm model:smoke codex`. With `CODEX_MODEL` unset, the command lists available model slugs and exits with code 2. Put your selection in the local `.env` and run the command again only if you want to send the fixed `COURSE_OK` request. Inference requires an eligible account and uses quota. A successful sign-in alone does not verify inference.

## Work through the lessons

The flowchart at the top of each lesson shows the capabilities covered so far. Select a node to jump to the code block and file path where that capability first appears. The diagram marks what the current lesson adds. Tool observations go back to the model. Individual examples explain which components are connected. When editing a code block or diagram node, run `node scripts/build-architecture.mjs` to regenerate the diagrams and anchors.

Use the code toolbar to create, append to, replace, or update the stated file or file part. For an update, follow the linked name to see the previous definition, then use browser Back to return to your edit. Required application work and optional observation scripts have distinct visual treatments; reading and solutions have no copy button. The lesson header provides copyable check and example commands. A lesson check displays actual offline results and the return value of any written observation script. Multi-lesson checks summarize progress and show failures. Example commands display the written observation scripts’ return values and a summary. Offline checks do not verify live model access. Keep the evolving agent and lab implementations under `src/agent/`. Keep observation scripts, assertions, and fakes under `src/examples/`, named for the behavior they demonstrate. Each observation script exports a zero-argument async `demoLesson` function returning its observations. From the course checkout, run `pnpm examples 01` to compare the returned values against the lesson expectations, then vary inputs or the fake model. The example uses a file-relative import such as `../agent/bot.ts`. Use the checklist, optional quiz, and references after the code. Create observation scripts as the corresponding lessons introduce them.

Keep one CLI entry point throughout the course. Lessons 04–05 add consent and recall to chat. Lesson 08 introduces a single tool call per step, Lesson 10 shares the loop between chat and single tasks, and Lesson 11 adds batches. Lesson 12 replaces the public sample map with `notes.json` in the selected data directory. From that lesson onward, use an empty practice directory for changes. Only the model is simulated by `--fake`. Approved writes and explicitly selected MCP scripts run locally.

From Lesson 12, run `pnpm cli --fake --chat --data-dir data/approval-lab` in the exercise workspace. Enter `Write note plan: Friday.`, review the proposal and type `yes`. Enter `Read note plan.` and then `/exit`. Repeat the read after restarting. Piped input cannot approve note writes or checkpoint recovery. Use `--session` to keep text pairs or `--checkpoint` to preserve the full history and write ledger from Lesson 16. To reopen a trusted checkpoint, keep the path after `--checkpoint`, add the `--resume` flag and confirm in the terminal. For example, run `pnpm cli --fake --checkpoint data/run.json hello` with a new path, then run `pnpm cli --fake --checkpoint data/run.json --resume "second turn"`. Use one process per data directory.

The root TypeScript project includes `src/agent/`. The [examples configuration](src/examples/tsconfig.json) inherits the strict Node.js and ESM settings and checks observation scripts separately. `pnpm typecheck` checks the application and existing observation scripts. `pnpm build` compiles the application. Diagnose unused imports and missing Node.js type definitions separately.

Keep temporary experiments under `src/sandbox/`. Its [configuration](src/sandbox/tsconfig.json) uses strict Node.js and ESM settings with `noEmit`. Run `pnpm typecheck:sandbox` to check the sandbox. When there are no TypeScript files, the command reports that it skipped the check. Git tracks the configurations and ignores TypeScript drafts under `src/examples/` and `src/sandbox/` in the course checkout.

The lesson HTML is the source of the agent examples. `pnpm validate:code` assembles them lesson by lesson in a temporary directory, checks strict types and expected output, runs all applicable behavior tests, and finishes with a build and CLI smoke test. It operates offline and separately from your agent source, older exercises, and `data/`. `pnpm validate` includes this course check. Run `pnpm lesson NN` to check that lesson’s source files and their imports, the optional observation function, and application behavior. Missing observation functions are omitted. Incorrect returns fail the command independently of the application. The first lesson tests the offline CLI in a temporary directory. Lesson 24 checks the integrated CLI. Tests leave learner files in place.

## Course roadmap

[Data Structures from Arrays to Balanced Trees](site/index.html#unit-data-structures) is a standalone topic with diagrams and switchable TypeScript and Python code. It covers linear structures, hash tables, heaps, search trees, tries, graphs, union-find, Fenwick trees, segment trees, LRU caches, red-black trees, and B+ trees. The red-black and B+ tree examples implement lookup, insertion, and deletion. The B+ tree also supports range queries. Use `src/sandbox/data-structures/` for exercises and `course/data-structures/code/` for reference implementations. Python examples require Python 3.9 or later. Run `pnpm validate:data-structures` to check both reference languages. Both examples return observations from explicit functions; use `pnpm examples:data-structures sequences` from the course checkout to verify the saved TypeScript and Python exercise files for a topic (replace `sequences` with its filename stem). You can practice either language or both. Only implemented examples count. After editing reference code or topic content, run `node scripts/build-data-structures.mjs` to regenerate the HTML. Run `pnpm course:build` after changing the teaching fragments or curriculum.

Start offline and follow the lesson numbers in order. Run each cumulative stage after its last lesson (01, 02, 05, 08, 11, 19 or 24). Lesson 01 builds the single-turn bot, 02 adds history, and 03 persists sessions. Lessons 04–05 add explicit memory, 06–08 introduce read-only tools, and 09–11 build the agent loop. Lessons 12–19 cover reliability and context, 20 connects Codex and DeepSeek, 21–23 add skills, MCP, and retrieval grounding, and 24 verifies the complete agent.

```sh
pnpm examples 01
pnpm lesson 01
pnpm run stage chat
pnpm run stage history
pnpm run stage memory
pnpm run stage tools
pnpm run stage agent
pnpm run stage reliable
pnpm run stage complete
pnpm check
```

Use `pnpm run stage` to select this repository’s script because pnpm 11 has a built-in command named `stage`. Lesson tests check the available public functions and the types of saved source. Stage tests include earlier behavior. Missing modules and exports are pending. An explicit lesson request checks enhancements to existing functions even without an observation script. A cumulative check marks recognized earlier versions of the same behavior as pending. You can reorganize implementation details while preserving the current lesson’s public entry points and behavior.

`pnpm typecheck` reports a skip when both the application and observation directories lack TypeScript source. `pnpm build` reports a skip when the application has no TypeScript files. `pnpm lesson NN`, `pnpm run stage`, `pnpm test`, and `pnpm check` group pending work by lesson. Actual type, import, and behavior failures still produce a nonzero exit code. A successful command with pending lessons does not certify completion. Create the lesson 01 entry point before running `pnpm cli`.

`At` points to the exercise file and line when a runtime error includes a source location. If a shared type check fails, `Lesson behavior` counts only the behavior checks. If the summary ends with `Checks failed: Source types.`, the command failed even if all behaviors passed.

## Model and authentication boundaries

- `support/openai-auth.mjs` provides this app’s OAuth sign-in, PKCE, OIDC identity validation, atomic credential writes with mode `0600`, and bounded refresh. It stores credentials in the app’s private configuration directory. The app supports one account, and you complete sign-in and permission review in the browser.
- `support/model.mjs` calls the model directly through the official `openai` SDK. The course’s `codex` provider uses the app’s ChatGPT OAuth token with the Responses API. Your code owns the agent loop.
- From lesson 06, the model returns the course’s JSON Decision format. Your runtime validates the decision, executes tools, and sends observations back.
- Lesson 20 explains authentication and transport and introduces DeepSeek through Chat Completions JSON at `https://api.deepseek.com` with a separate `DEEPSEEK_API_KEY`. The course provides Codex and DeepSeek as model providers.
- From Lesson 20, set `AGENT_PROVIDER` to `codex` or `deepseek` for both single tasks and `--chat`. Node.js loads the local `.env` file, which Git ignores. The offline checks use local provider fixtures and a temporary MCP process in Lesson 24.
- Offline tests cover the public behavior of the program. Verify live model connections, interactive CLI use, operating system permissions, and remote MCP separately.

From lesson 20, set your DeepSeek key in your local `.env` before running the DeepSeek commands.

```sh
pnpm model:smoke deepseek
AGENT_PROVIDER=deepseek pnpm cli "Read note plan."
AGENT_PROVIDER=codex pnpm cli "Read note plan."
pnpm auth:logout
```

`auth:logout` removes the local access and refresh tokens and keeps the host ID and app registration. To revoke remote access, use ChatGPT settings. Keep OAuth tokens in the app’s credential store. If a forced shutdown leaves `openai.json.lock`, check for an active authentication process before removing that specific lock. Live OAuth and DeepSeek verification require your authorization.

## Maintain and check the shared reader

The builder, example verifier and lesson reporter use the release in `vendor/` pinned by `pnpm-lock.yaml`. To preview a local template, run `npm ci` in its checkout, then set `HTML_COURSE_TEMPLATE` to that absolute path and run `pnpm course:build --out ./preview` here. Unset the variable before verifying the pinned release.

To upgrade, run `npm run course:upgrade -- ../Typescript-Agent-Notes` from the [template checkout](https://github.com/terencedotl/html-course-template), adjusting the target directory if needed. Then run `pnpm install --frozen-lockfile`, `pnpm course:build` and `pnpm validate` here. Commit the archive, manifest, lockfile and site together. To roll back, restore all four from the same revision and reinstall with the frozen lockfile.

[course-template.json](course-template.json) declares the curriculum, content source paths, and code-check commands. The course-specific test harness owns its behavior, including incomplete learner work.

```sh
pnpm course:check
pnpm course:build
pnpm course:verify
pnpm course:test --unit lesson-01
pnpm course:test --unit data-structures
pnpm course:test
```

Content and generated-site verification do not run learner code. The last command runs configured offline reference, data-structure, and learner checks. Rebuild after source or shared-template changes; commit the generated `site/` with source changes. Do not directly edit its assets or change the exercise workspace while maintaining the reader.

## Repository layout

Paths under `src/` are relative to the exercise workspace. The course checkout supplies the shared support modules and test contracts.

- [site/index.html](site/index.html) is the generated course home; `course/index.html` is an entry link. `course-template.json` defines the curriculum. `course/lessons/` contains the 24 lessons with code, explanations, output, troubleshooting, variations, three levels of hints, quizzes, and checks. `course/reference/` contains six printable references. `site/assets/` contains generated shared reader assets. `course/getting-started.html` contains the setup and stage-check guide.
- `src/agent/` holds the learner’s evolving implementation. Add files as the relevant lessons introduce them.
- `src/examples/` holds the current lessons’ observation scripts, assertions, and fakes. The checkout supplies its type-checking configuration.
- `src/sandbox/` holds temporary experiments with a strict, no-emit Node.js configuration.
- `docs/` contains the course mission, maintenance notes, terminology, resources, and design. `docs/learning-records/` captures learning background and verified progress. `docs/adr/` records decisions.
- `support/` provides authentication, both provider transports, and the Decision schema.
- `tests/agent.test.ts` checks each lesson’s behavior and public contracts. Its protocol types belong to the tests. Keep these checks intact while implementing the exercises.
- `scripts/` provides preview, structure checks, validation of HTML examples, and lesson and stage checks.
- The optional personal workspace can hold the legacy foundations exercise under `legacy-exercises/foundations.ts`.

Find the archived course and Pi walkthrough at the Git tag `course-v1-before-agent-only-refactor`. The tag `reference-solution-v1` holds the original complete reference solution.

See the [mission](docs/MISSION.md), [maintenance notes](docs/NOTES.md), and [context](docs/CONTEXT.md) for course conventions, and the [resources](docs/RESOURCES.md) and [design](docs/design.md) for supporting material.
