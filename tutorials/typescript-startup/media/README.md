# TypeScript Startup

English · [简体中文](README_zh.md)

Learn TypeScript and Node.js in 24 lessons for readers with programming experience. The course uses Java and Python comparisons and builds toward a Notes CLI. The [course home](site/index.html) covers language basics, the type system, runtime behavior and asynchronous programming, and Node.js engineering. It also links to six [reference pages](site/index.html#references).

## Read the course

Open [site/index.html](site/index.html) in a browser. The shared Material 3 Expressive reader provides a module outline, section navigation, reading progress, Chinese/English/parallel reading, code copying, quizzes with explanations, and course-wide search (Cmd/Ctrl+Shift+F). Expand a section to jump to a topic. Search for `demoPrefixes` to open the example directly, and use Resume on the overview to return to your last unfinished reading position. The previous home URL also opens the generated reader. Progress and quiz scores are local self-reports, never evidence of passing the Lab.

The 24 lessons, six reference documents and getting-started guide are authored as content-only HTML. Edit `lessons/`, `reference/`, and `getting-started.html`. Open the generated site rather than individual source fragments.

## Run examples and Labs

Use Node.js 24.12 or newer within the 24.x series and pnpm 11.22.0. Install the course dependencies from this checkout:

```sh
pnpm install --frozen-lockfile
```

The installation includes the shared template and checking tools. The first install may need network access for dependencies. To practice in this checkout, create `src/` and save each Lab in `src/lesson-NN.ts`. Read the required concepts in order before attempting the knowledge check. Use an isolated scratch file or the [TypeScript Playground](https://www.typescriptlang.org/play) to inspect small examples if helpful. Neither reading examples nor optional runnable examples need to be transcribed. Only the single Lab requires an implementation. For example, save the Lesson 04 code in `src/lesson-04.ts` and run the following command from the course checkout.

```sh
pnpm lesson 04
```

For an optional AIGC-NEXUS workspace, install dependencies in `exercises/typescript-startup`, then create `~/.config/learning-workspaces/paths.json` and set its JSON key `nexus` to the AIGC-NEXUS checkout. If `XDG_CONFIG_HOME` is set, put `learning-workspaces/paths.json` under it. Use an absolute path or a path relative to the configuration file. Without the `nexus` setting, the commands use this checkout’s `src/`. Use a two-digit lesson number.

Code block toolbars identify required practice, optional practice, reading, and solutions. Practice blocks show the destination TypeScript file, edit action and copy button. Standalone runnable knowledge checks are also optional practice: predict the result first, then write and run the named example. Type-only predictions and dependent reading fragments are excluded from learner runtime checks. An untouched Lab scaffold stays pending while completed examples can still be checked. Lesson commands display actual return values from written examples and representative Lab executions, followed by a concise status and failure details. Example commands display only the written examples’ return values and a summary. No extra logging is needed in learner code. A top-level `console.log` still runs when Node.js loads your file.

`Expected` is the value the check requires. `Actual` is the value observed when it runs your saved code with that input. For runtime errors, `At` shows the available source location, including the column when known. If a Lab passes but an example fails, the check summary ends with the lesson number of the failed example.

For optional runnable examples, keep the named zero-argument exports shown in the lesson and return their results; do not add logging just to display values. Run `pnpm examples NN` from the course checkout. The checker calls the examples named in the lesson and compares their return values with the expected results. A `Skipped` hint points to a possible spelling error in an exported function. Check the name at the indicated line. The suggested function does not run until the export matches exactly. Exported names identify exercises; local variable and parameter names are unrestricted by the verifier. Object property names and data shapes are part of the displayed return contract. The lesson check type-checks saved source, validates available examples, and tests the Lab when its required function is exported. Missing Lab files or exports count as pending. Wrong values, type errors and runtime errors fail the check. No examples are required for the Lab check. Each lesson provides a starter, explicit value/type expectations, the complete contract, tiered hints, a solution, and five concept questions with explanations. The supplementary reading follows the quiz.

| Command | Purpose |
| --- | --- |
| `pnpm examples 01` | Check the declared examples you wrote for the lesson |
| `pnpm lesson 01` | Check saved source, run written examples, and test the available Lab |
| `pnpm course:check` | Validate the shared reader's source and links without writing |
| `pnpm course:test --unit lesson-01` | Run the configured code checker for lesson 01 |
| `pnpm course:test` | Run strict reference checks and available learner code checks |
| `pnpm validate` | Verify the generated site, teaching contracts and reference code |
| `pnpm validate:code` | Strictly validate reference examples and Labs in a temporary workspace |
| `pnpm course:verify` | Verify that the generated site matches its sources and template |
| `pnpm test:course` | Run course teaching-contract and example-runner tests |
| `pnpm test:cli` | Build, install offline and exercise the assembled Lesson 24 CLI in temporary directories |
| `pnpm typecheck` | Check test code from the course checkout or your implementation from the exercise directory |
| `pnpm build` | Compile your source to `dist/` from the exercise directory |
| `pnpm test` | Summarize all 24 Labs and flag errors in saved examples |
| `pnpm check` | Validate lessons and references, test the course tools, check types and run available lesson work |

Use `pnpm lesson NN` throughout a lesson, without waiting for the Lab. Unwritten optional examples are omitted. `pnpm examples NN` suggests a first export if none run. `pnpm lesson NN` prints the actual values, then one Lab status. An incorrect optional example fails the command even when the Lab passes. A zero exit code with pending or skipped checks does not mean the lesson or course is complete. Example values are automatically compared against the published expectations. Unmarked explanatory snippets and intentionally incomplete fragments are not executed.

After Labs 19, 20, 22 and 24, create `src/notes-store.ts` and `src/cli.ts` from the [integration guide](site/index.html#unit-lesson-24). Run `pnpm test:cli` in the course checkout. It compiles the entry and its imports, checks text and JSON output across restarts, verifies invalid data survives failed writes, then installs a temporary package offline and checks `notes --help`. It uses the course’s example bin mapping. For a manual check, run `pnpm build` and `node dist/cli.js --help` in your exercise directory. `pnpm notes` runs the source. This CLI uses `.notes/notes.json` under the working directory and assumes a single writer.

## Teaching approach

The curriculum is organized around everyday types, narrowing, functions, object types and type manipulation, following the [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html). Each lesson presents explicit goals and prerequisites, visible explanations organized by concept, a prediction checkpoint, an independent Lab with a solution, and a concept quiz, inspired by [Total TypeScript’s exercise-driven tutorials](https://www.totaltypescript.com/tutorials/beginners-typescript) and [Exercism’s concept-focused syllabus guidance](https://exercism.org/docs/building/tracks/syllabus/). Node.js labs build toward the Notes CLI.

## Maintain the course

The builder, example verifier and lesson reporter use the release in `vendor/` pinned by `pnpm-lock.yaml`. To preview a local template, run `npm ci` in its checkout, then set `HTML_COURSE_TEMPLATE` to that absolute path and run `pnpm course:build --out ./preview` here. Unset the variable before verifying the pinned release.

To upgrade, run `npm run course:upgrade -- ../Typescript-Startup` from the [template checkout](https://github.com/terencedotl/html-course-template), adjusting the target directory if needed. Then run `pnpm install --frozen-lockfile`, `pnpm course:build` and `pnpm validate` here. Commit the archive, manifest, lockfile and site together. To roll back, restore all four from the same revision and reinstall with the frozen lockfile.

Edit [course-template.json](course-template.json) for module ordering, titles, source profiles, and code-check commands. For rendering changes, maintain the central template rather than editing the generated site.

```sh
pnpm course:check
pnpm course:build
pnpm course:verify
pnpm course:test --unit lesson-01
```

Commit the generated `site/` with source changes. The HTML fragments remain the teaching and exercise-contract source; the shared template owns all presentation. The shared checker executes the configured course commands only when explicitly requested and preserves the underlying pending/skipped results.

- Keep Chinese and English explanations aligned in the same HTML file and share code blocks across reading modes. Mark each optional example with `data-code-role="example"` and `data-example`, then add matching `data-expected-for`. The verifier compiles each example independently and alongside both the starter and solution. Keep diagnostic output and actual CLI output tests separate from returning observations. Mark standalone type-check-only snippets with `data-typecheck`; compile but do not execute them.
- Keep the required path in order: learning focus, goals, prerequisite review, concept-by-concept teaching, common pitfalls, knowledge check, Lab starter and full requirements, hints, solution, and quiz. Place comparisons, optional example variations, and references after the quiz. Never fold core concepts or required Lab specifications; only the knowledge-check answer, hints, and solutions may be disclosed on demand. Teach assessed concepts and syntax before requiring them. Use minimal reading examples and avoid repetitive coding tasks; reserve implementation for the single Lab. Lessons 14, 17, 20, 23, and 24 also use practical module, tooling, testing, and integration observations. The solution section must include the Lab's named function export. Use five questions with distinct answer options and specific explanations.
- Introduce each assessed syntax or API with its meaning and a minimal concrete example in the required teaching path before using it in pitfalls, predictions, the Lab, or quizzes. Move such explanations out of optional reading; keep optional variations nonessential. Review the actual instructional sequence rather than only the section headings. The reference checker compiles each example in reading order with earlier examples and explicitly marked support only, without later examples or the Lab solution.
- Rebuild with `pnpm course:build` after editing content or updating the shared template. The generated reader searches the current course content.
- Run `pnpm validate`, `pnpm test:course`, and `pnpm typecheck` for course changes. Use `pnpm test` for saved lesson work and `pnpm test:course` for course tools. Pending learner checks do not certify completion.

## License

The course text and repository code use the [MIT License](LICENSE).
