# TypeScript Startup

[English](README.md) · 简体中文

24 节 TypeScript 课程，面向有编程基础、希望系统学习 JavaScript / TypeScript 的读者，包含 Java / Python 对照。通过开发笔记 CLI 场景，学习语法、类型建模、异步和 Node.js 工程实践。

路线：**01–04 语言基础 → 05–12 类型系统 → 13–16 运行时与异步 → 17–24 Node 工程**。完整目录在[课程首页](site/index.html)，另有六份[速查资料](site/index.html#references)。

## 快速开始

直接用浏览器打开 [site/index.html](site/index.html)。统一的 Material 3 Expressive 阅读器提供模块目录、本页导航、学习进度、中文/英文/中英对照、代码复制、附解析的测验以及全课程搜索（Cmd/Ctrl+Shift+F）。展开章节可直接跳转到小节。搜索 `demoPrefixes` 可直接进入示例，在概览点击继续学习可回到上次未读完的位置。原首页地址也会打开生成的阅读器。进度和测验分数仅为本地个人记录，不能证明 Lab 通过。

24 节课文、六份速查及开始学习指南均使用仅包含教材内容的 HTML。编辑 `lessons/`、`reference/` 与 `getting-started.html`，阅读时打开生成的网站而非单独的内容片段。

## 如何练习

使用 **Node.js 24.x 系列的 24.12 或更高版本**和 **pnpm 11.22.0**。在教材目录安装依赖。

```sh
pnpm install --frozen-lockfile
```

安装时会一并装好统一模板和练习检查工具，首次安装可能需要联网下载依赖。直接在本仓库练习时，创建 `src/`，把每课的核心 Lab 保存到 `src/lesson-NN.ts`。先按顺序阅读必学知识点，再做随堂自检。可在独立临时文件或 [TypeScript Playground](https://www.typescriptlang.org/play) 中观察简单示例。不需要逐个跟写正文示例或选读的运行示例；每课只要求独立实现一个 Lab。例如，把第 04 课的代码保存到 `src/lesson-04.ts`，从教材目录运行以下命令。

```sh
pnpm lesson 04
```

如果选用 AIGC-NEXUS 作为外部练习目录，先在 `exercises/typescript-startup` 安装依赖，再创建 `~/.config/learning-workspaces/paths.json`，将 JSON 字段 `nexus` 设为 AIGC-NEXUS 仓库目录。若设置了 `XDG_CONFIG_HOME`，则将 `learning-workspaces/paths.json` 放在该目录下。可使用绝对路径或相对于配置文件的路径。未设置 `nexus` 时，命令使用课程仓库的 `src/`。课号必须补零。

代码块顶部显示练习、选练、仅阅读及参考答案。练习与选练提供目标 TS 文件、编辑动作和复制按钮；能够独立运行的随堂自检也是选练：先预测结果，再编写并运行指定函数。仅涉及类型推理的自检和依赖其他片段的阅读代码不会被计入学习者运行检查。直接复制 Lab 起始代码后，在未替换 TODO 占位实现时 Lab 保持待完成，仍可检查已完成的示例。单课命令展示已编写示例的实际返回值与具有代表性的 Lab 执行结果，并附简洁的验收状态和失败详情；示例命令仅展示已编写示例的返回值与汇总。学习者源码无需额外打印日志。若在文件顶层写了 `console.log`，Node.js 加载文件时仍会执行这条语句。

`Expected` 是本次检查的预期结果，`Actual` 是用该输入运行已保存的代码时观察到的值。运行时错误有位置信息时，`At` 会指向对应的文件和行号，有列号时也会显示。如果 Lab 通过但选练出错，验收汇总末尾会指出选练失败的课号。

可选的可运行示例使用教材指定的命名零参数函数导出，直接返回结果，不为显示值额外打印日志。在教材目录运行 `pnpm examples NN`，只调用教材显式声明的示例，并对照预期返回值进行断言。看到 `Skipped` 时，可按提示的行号核对导出函数名。只有与教材入口精确匹配的函数才会被调用。验证器不限制局部变量和参数的命名。返回对象的属性名与数据结构属于教材展示的返回值契约。单课检查类型、已写示例以及已导出的 Lab 实现。文件或 Lab 导出缺失标记为待完成；返回值错误、类型错误或运行错误均失败。不编写可选示例也可以验收 Lab。各课提供起始代码、明确的运行结果与类型检查条件、完整契约、分层提示和参考答案。五道概念测验统一提交，显示得分、每题正误和解析；补充阅读置于测验之后。

| 命令 | 用途 |
| --- | --- |
| `pnpm examples 01` | 验证该课已写好的指定示例 |
| `pnpm lesson 01` | 检查该课已保存的源码、示例和已实现的 Lab |
| `pnpm course:check` | 只读验证统一阅读器的内容与链接 |
| `pnpm course:test --unit lesson-01` | 执行第 01 课配置的代码检查 |
| `pnpm course:test` | 严格验收参考代码并检查已写的学习者代码 |
| `pnpm validate` | 验证生成站点、内容契约和参考代码 |
| `pnpm validate:code` | 在临时工作区严格验证参考示例与 Lab |
| `pnpm course:verify` | 验证生成的网站是否与内容源及模板一致 |
| `pnpm test:course` | 运行教材契约及示例运行器测试 |
| `pnpm test:cli` | 在临时目录构建、离线安装并验证第 24 课组装的 CLI |
| `pnpm typecheck` | 在教材目录检查测试代码，在练习目录检查个人实现 |
| `pnpm build` | 在练习目录编译现有源码到 `dist/` |
| `pnpm test` | 汇总全部 24 个 Lab，并报告已编写示例中的错误 |
| `pnpm check` | 校验教材和参考代码、测试课程工具、检查类型并运行已编写的练习 |

学习过程中随时运行 `pnpm lesson NN`，无需等待 Lab 完成。未写的选练不计入进度。没有可运行示例时，`pnpm examples NN` 会提示可以先导出哪个函数。`pnpm lesson NN` 先打印实际结果，再显示一条 Lab 状态。已写的选练出错会让命令失败，即使 Lab 本身已通过。有待完成或跳过项时，即使退出码为 0，也不代表本课或全部课程已完成。示例返回值自动对照教材预期进行验证；未声明的解释性或不完整片段不会执行。

完成第 19、20、22、24 课 Lab 后，按[集成说明](site/index.html#unit-lesson-24)创建 `src/notes-store.ts` 和 `src/cli.ts`。在课程目录运行 `pnpm test:cli`。它编译入口及其依赖，重启进程核对文本和 JSON，验证失败写入不会覆盖异常数据，再用课程示范的 bin 映射创建临时包，离线安装并验证 `notes --help`。手动检查时，在练习目录运行 `pnpm build` 和 `node dist/cli.js --help`。`pnpm notes` 运行源码。此 CLI 使用工作目录下的 `.notes/notes.json`，假设同时只有一个写入者。

## 教学方式

课程按 [TypeScript 官方 Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) 的日常类型、收窄、函数、对象类型和类型推导结构组织类型系统学习。每课列出学习目标与前置知识，按知识点展开必读讲解，再安排随堂预测实验、独立 Lab、参考答案和概念测验，参考 [Total TypeScript 的练习驱动教程](https://www.totaltypescript.com/tutorials/beginners-typescript) 和 [Exercism 的概念练习设计指南](https://exercism.org/docs/building/tracks/syllabus/)。Node.js 部分逐步构建 Notes CLI。

## 参与维护

构建器、示例校验器和单课测试报告使用 `vendor/` 中由 `pnpm-lock.yaml` 固定的版本。预览本地模板时，在模板仓库运行 `npm ci`，再将 `HTML_COURSE_TEMPLATE` 设为模板的绝对路径，回到课程目录运行 `pnpm course:build --out ./preview`。验证固定版本前清除该环境变量。

升级时，在[模板仓库](https://github.com/terencedotl/html-course-template)运行 `npm run course:upgrade -- ../Typescript-Startup`，按实际位置调整课程路径。然后在课程目录运行 `pnpm install --frozen-lockfile`、`pnpm course:build` 和 `pnpm validate`。将安装包、依赖清单、锁文件和生成的网站一同提交。回退时从同一提交恢复这四项，再按锁文件重新安装。

使用 [course-template.json](course-template.json) 配置模块顺序、标题、内容导入规则及代码检查命令；界面变化在公共模板中维护，不直接编辑生成的网站。

```sh
pnpm course:check
pnpm course:build
pnpm course:verify
pnpm course:test --unit lesson-01
```

内容更新时同时提交生成的 `site/`。原始 HTML 仍为教材及练习契约的内容源。统一测试入口仅在明确执行时运行课程定义的命令，保留原检查器对未完成和跳过项的区别。

课程在 `lessons/`，速查在 `reference/`，开始学习指南在 `getting-started.html`，生成的网页资源在 `site/assets/`，运行与验收工具在 `scripts/` 和 `tests/`。修改中英文说明时，同步更新同一处的 `course-zh` 和 `course-en` 文本；代码块与程序输出使用英文，三种阅读模式共用。函数用 lowerCamelCase，类型用 PascalCase。先讲后练，关联示例共用定义，改名同步 HTML 与 TS，不随意改变 Lab 契约。提交前运行 `pnpm validate`、`pnpm typecheck`，并验证受影响的示例、Lab 或工具测试。

维护时保持每课一个 `#lab` 区域，以及 `#solution` 代码块中一个普通命名函数导出；运行工具从此识别 Lab，不另建函数名单。可运行示例须使用命名的零参数函数导出，声明 `data-code-role="example"` 和 `data-example` 并配对 `data-expected-for`。校验会分别编译独立示例、示例与起始代码以及示例与完整答案的组合；普通示例返回观察结果，真实 CLI 输出检查与普通示例分开。未声明的导出不会被自动调用。独立类型检查片段使用 `data-typecheck`，只编译、不执行。必学路径按学习重点、学习目标、前置回顾、分知识点讲解、常见误区、随堂自检、Lab 起始代码与完整契约、提示、答案、测验排列；语言对照、选读示例及参考资料置于测验之后。核心知识和 Lab 必要条件不得折叠；随堂自检答案、提示和参考解答可以按需展开。先讲解再考查或要求使用新语法。阅读示例尽量简短，不要求重复编写；每课只安排一个综合 Lab。第 14、17、20、23、24 课还包含模块、工具链、测试与集成的实际操作观察。每课测验固定 5 题，共用一个表单和提交按钮，每题使用独立选项组并附具体解析；两个选项等长，正确答案位置保持均衡。

内容审阅以实际知识顺序为准：误区、自检、Lab 或测验要求的语法/API，须在必读路径中先解释含义并展示最小具体示例；不能将必要讲解留到选读。参考检查会逐个编译按阅读顺序累积的示例，只包含已经展示的示例及明确声明的依赖，不借用后续代码或 Lab 答案。

修改教材后执行 `pnpm course:build`，并提交生成的网站。`pnpm validate` 会检查网站是否与当前教材及模板一致。搜索数据只来自教材内容，不执行示例，也不读取学习者源码。

## 许可证

课程正文与仓库代码采用 [MIT 许可证](LICENSE)。
