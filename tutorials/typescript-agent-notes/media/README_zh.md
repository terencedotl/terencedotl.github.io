# Agent Notes · 从 bot 到完整 Agent

[English](README.md) · 简体中文

通过 24 节中文 HTML 教程逐步构建一个 Project Assistant。每课包含分步代码、逐段解析、附预期输出的可运行示例、故障排查和独立变式练习。TypeScript 基础请在 [TypeScript Startup](https://github.com/terencedotl/typescript-startup) 学习。本课程面向已有语法基础的读者，专注于实现 Agent。

## 阅读课程

在浏览器中直接打开 [site/index.html](site/index.html)。统一的 Material 3 Expressive 阅读器包含七个模块的 24 课、六份速查、开始学习指南，以及 Agent 架构和数据结构两个专题，保留程序流程图、代码跳转、练习、测验及 TypeScript/Python 代码切换。展开章节可直接跳转到小节。按 Cmd/Ctrl+Shift+F 搜索并定位到段落或示例，点击概览的继续学习可回到上次未读完的位置。阅读完成状态和自测分数仅为本地个人记录，实际实现需要通过终端代码检查。课程首页会跳转到生成的阅读器，教材文件仅包含内容片段。需要本地预览时运行 `pnpm dev`，打开[课程页面](http://127.0.0.1:4173)，按 Ctrl+C 停止服务。

完成第 24 课后，可阅读[基于 Pi 的企业级 Agent 架构](site/index.html#unit-enterprise-agent-architecture)，了解服务端 Agent 如何实现会话亲和调度、工具执行隔离与跨 Worker 恢复。

## 运行练习

### 离线起步

1. 使用 Node.js 24.x 系列的 24.12 或更高版本，以及 pnpm 11.19.0。在课程目录运行 `pnpm install --frozen-lockfile`，同时安装统一模板和练习检查工具。首次安装可能需要联网下载依赖。
2. 按第 01 课在练习目录创建 `src/agent/bot.ts` 和 `src/agent/cli.ts`。默认练习目录就是课程目录。提供的 `../../support/model.mjs` 模块用于选做的真实连接。
3. 在练习目录运行 `pnpm cli --fake "hello"`，应看到 `Fake reply: hello`。离线练习请保留 `--fake`。省略它会选择真实模型。
4. 在课程目录运行 `pnpm lesson 01`。需要检查教材时，单独运行 `pnpm validate` 在临时目录验收。两项检查都不要求模型账号。

### 可选的 AIGC-NEXUS 练习目录

如果你已在使用 AIGC-NEXUS，可将 Agent 实现和观察脚本保存在其中的 `exercises/typescript-agent-notes` 目录。请在课程仓库和该练习目录分别运行 `pnpm install --frozen-lockfile`。

创建 `~/.config/learning-workspaces/paths.json`。如果设置了 `XDG_CONFIG_HOME`，则在该目录下创建 `learning-workspaces/paths.json`。将 `nexus` 设为 AIGC-NEXUS 仓库目录，将 `typescriptAgentNotes` 设为本课程仓库目录。支持绝对路径和相对于配置文件的路径。Nexus 的 CLI 从课程仓库加载共享支持模块。未配置 `nexus` 时，验收使用当前课程仓库的 `src/`。

从课程仓库运行单课验收、阶段验收、类型检查和构建。

```sh
pnpm examples 01
pnpm lesson 01
pnpm run stage chat
pnpm typecheck
pnpm build
```

使用 Nexus 时，从练习目录运行 `pnpm cli`，从教材目录运行示例验证命令。

### 第 20 课选做的真实连接

1. 运行 `pnpm auth:login`，在浏览器中为本应用授权。用 `pnpm auth:status` 查看连接状态。
2. 运行 `pnpm model:smoke codex`。未设置 `CODEX_MODEL` 时只列出账户可用的模型 slug 并以退出码 2 结束。将所选模型写入本地 `.env`。愿意发送固定的 `COURSE_OK` 请求时，再运行一次。推理需要符合条件的账户并消耗额度。仅登录成功不能证明推理可用。

## 如何跟练

每课开头的流程图展示截至当前课的能力。点击节点可跳到首次讲解该能力的代码块和文件路径。图中标记了本课新增的能力。工具观察结果会回到模型，各示例会说明哪些组件已经接通。修改课程代码块或流程图节点后，运行 `node scripts/build-architecture.mjs` 重新生成流程图与锚点。

按照代码块工具栏显示的目标文件和编辑动作创建、追加、替换文件或更新指定片段。局部替换时，点击带链接的名称可查看上一处定义，再用浏览器后退键回到编辑位置。必做应用实现与选练观察脚本有不同视觉层级，仅阅读和参考答案没有复制按钮。课首提供可复制的单课检查及示例命令。单课检查展示离线应用场景和已编写观察脚本的实际结果。多课检查汇总各课进度并显示失败详情。示例命令仅展示已编写观察脚本的返回值与汇总，离线验收不代表真实模型连接已通过。持续演进的 Agent 和练习实现放在 `src/agent/`。观察脚本、断言和模拟实现放在 `src/examples/`，按展示的行为命名。每个观察脚本导出零参数异步函数 `demoLesson` 并返回观察结果。第 01 课从教材目录运行 `pnpm examples 01`，自动比较返回值与教材预期，再改变输入或模拟模型。示例从自身文件位置导入应用，例如 `../agent/bot.ts`。看完代码后可使用验收清单、选做测验和参考资料。观察脚本随对应课程按需创建。

全程保留一个 CLI 入口。第 04–05 课在聊天中加入记忆确认与检索，第 08 课每步执行一个工具调用，第 10 课让聊天和单次任务共享循环，第 11 课加入批量调用。第 12 课用所选数据目录的 `notes.json` 替代公开样本 Map。从这一课起，请使用空的练习目录。 `--fake` 只模拟模型，已批准的写入和明确指定的 MCP 脚本都会在本机实际执行。

从第 12 课开始，在练习目录运行 `pnpm cli --fake --chat --data-dir data/approval-lab`。输入 `Write note plan: Friday.`，核对提案后输入 `yes`。再输入 `Read note plan.` 和 `/exit`，重启后再次读取。管道输入无法批准笔记写入或检查点恢复。使用 `--session` 保存文本问答，或从第 16 课起使用 `--checkpoint` 保存完整历史与写入台账。恢复可信检查点时，文件路径仍跟在 `--checkpoint` 后，另加 `--resume` 开关并在终端确认。例如，先用新文件路径运行 `pnpm cli --fake --checkpoint data/run.json hello`，再运行 `pnpm cli --fake --checkpoint data/run.json --resume "second turn"`。每个数据目录只使用一个进程。

主 TypeScript 项目包含 `src/agent/`。[示例配置](src/examples/tsconfig.json)继承 Node.js 和 ESM 的严格设置，并独立检查观察脚本。`pnpm typecheck` 检查应用和已有观察脚本，`pnpm build` 编译应用。分别排查未使用的导入和缺少 Node.js 类型定义的问题。

临时试写放在 `src/sandbox/`。[该目录的配置](src/sandbox/tsconfig.json)使用严格的 Node.js 和 ESM 设置，并启用 `noEmit`。运行 `pnpm typecheck:sandbox` 检查临时练习。目录没有 TypeScript 文件时，命令会报告跳过。课程仓库用 Git 跟踪配置文件，并忽略 `src/examples/` 和 `src/sandbox/` 下的 TypeScript 草稿。

Agent 示例以课程 HTML 为源。`pnpm validate:code` 在临时目录中逐课组装示例，检查严格类型和预期输出，运行所有适用的行为测试，最后执行构建与 CLI 冒烟测试。整个过程离线执行，与个人 Agent 源码、旧练习和 `data/` 隔离。`pnpm validate` 包含这项教材检查。使用 `pnpm lesson NN` 检查本课源码及其依赖的类型、可选的观察函数和应用行为。未写的观察函数不计入进度。已写的示例返回值不符时，即使应用本身通过，命令仍会失败。第 01 课在临时目录测试离线 CLI，第 24 课检查完整 CLI。学习者已有文件不会被改写。

## 课程路线

[数据结构：从数组到平衡树](site/index.html#unit-data-structures)是独立专题，提供图示和可切换的 TypeScript、Python 代码。涵盖线性结构、哈希表、堆、搜索树、字典树、图、并查集、树状数组、线段树、LRU 缓存、红黑树和 B+ 树。红黑树与 B+ 树示例包含查找、插入和删除，B+ 树还支持范围查询。在 `src/sandbox/data-structures/` 编写练习，参考实现位于 `course/data-structures/code/`。Python 示例需要 Python 3.9 或更高版本。运行 `pnpm validate:data-structures` 检查两种语言的参考代码。两种语言均通过指定函数返回观察结果；从教材目录运行 `pnpm examples:data-structures sequences` 验证已保存的两种语言练习（将 `sequences` 替换为对应主题文件名，不含扩展名）。可以任选一种语言或同时练习两种语言，只统计已实现的示例。修改参考代码或专题内容后，运行 `node scripts/build-data-structures.mjs` 重新生成 HTML。修改教材内容或路线后，运行 `pnpm course:build` 重新生成统一阅读器。

从离线模式开始，按课号学习。在第 01、02、05、08、11、19、24 课学完后分别运行对应的累计阶段验收。第 01 课构建单轮 bot，第 02 课加入历史，第 03 课持久化会话。第 04–05 课添加显式记忆，第 06–08 课接入只读工具，第 09–11 课构建 Agent 循环。第 12–19 课讲可靠性与上下文，第 20 课接入 Codex 和 DeepSeek，第 21–23 课加入 Skills、MCP 和检索依据，第 24 课验收完整 Agent。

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

pnpm 11 有名为 `stage` 的内置命令，请写 `pnpm run stage` 调用本仓库的脚本。单课验收加载本课所需模块，再检查已编写源码的类型。阶段验收累计检查此前的行为。单课命令直接验收本课对既有函数的扩展，不依赖观察脚本。累计验收遇到可识别的早期实现时，会将尚未实现的扩展标为待完成。你可以重构内部实现，同时保留本课的公开入口与行为。

当应用和观察脚本目录均无 TypeScript 源码时，`pnpm typecheck` 会报告跳过。当应用没有 TypeScript 文件时，`pnpm build` 会报告跳过。`pnpm lesson NN`、`pnpm run stage`、`pnpm test` 和 `pnpm check` 按课汇总待完成项，缺失模块或未导出必需的函数时，该课标为待完成。实际类型、导入或行为错误仍导致非零退出码。有跳过项时，命令成功不代表完整验收通过。创建第 01 课的入口后再运行 `pnpm cli`。

运行时错误有位置信息时，`At` 会指向练习文件和行号。多课共用的类型检查失败时，`Lesson behavior` 只统计各课的行为检查。即使所有行为都通过，验收汇总末尾显示 `Checks failed: Source types.` 仍表示本次命令失败。

## 模型与认证边界

- `support/openai-auth.mjs` 提供本应用的 OAuth 登录、PKCE、OIDC 身份验证、`0600` 原子凭据写入和有限刷新。凭据保存在应用的私有配置目录。应用支持单账户，登录和权限确认由你在浏览器完成。
- `support/model.mjs` 使用官方 `openai` SDK 直接调用模型。课程的 `codex` provider 使用本应用的 ChatGPT OAuth 令牌调用 Responses API。Agent 循环由你自己的代码控制。
- 从第 06 课起，模型返回课程定义的 JSON Decision。由你的运行时验证决策、执行工具，并回传观察结果。
- 第 20 课讲解认证和传输，并接入 DeepSeek。它使用独立的 `DEEPSEEK_API_KEY` 和 `https://api.deepseek.com` 的 Chat Completions JSON 接口。课程提供 Codex 和 DeepSeek 两个模型 provider。
- 第 20 课起将 `AGENT_PROVIDER` 设置为 `codex` 或 `deepseek`，单次任务和 `--chat` 使用同一选择。Node.js 加载本地 `.env`，Git 忽略该文件。离线检查使用本机模拟的模型响应，第 24 课还会启动临时 MCP 测试进程。
- 离线测试覆盖程序的公开行为。真实模型连接、交互式 CLI、操作系统权限与远端 MCP 分别验收。

从第 20 课开始，可在本地 `.env` 设置 DeepSeek 密钥后运行以下 DeepSeek 命令。

```sh
pnpm model:smoke deepseek
AGENT_PROVIDER=deepseek pnpm cli "Read note plan."
AGENT_PROVIDER=codex pnpm cli "Read note plan."
pnpm auth:logout
```

`auth:logout` 移除本地访问令牌和刷新令牌，保留主机 ID 与应用注册信息。远端访问权限可在 ChatGPT 设置里撤销。请把 OAuth 令牌保存在应用的凭据存储中。如果强制退出留下 `openai.json.lock`，在移除这个锁文件前先确认没有认证进程运行。验证真实 OAuth 和 DeepSeek 连接需要你的授权。

## 维护与检查统一阅读器

构建器、示例校验器和单课测试报告使用 `vendor/` 中由 `pnpm-lock.yaml` 固定的版本。预览本地模板时，在模板仓库运行 `npm ci`，再将 `HTML_COURSE_TEMPLATE` 设为模板的绝对路径，回到课程目录运行 `pnpm course:build --out ./preview`。验证固定版本前清除该环境变量。

升级时，在[模板仓库](https://github.com/terencedotl/html-course-template)运行 `npm run course:upgrade -- ../Typescript-Agent-Notes`，按实际位置调整课程路径。然后在课程目录运行 `pnpm install --frozen-lockfile`、`pnpm course:build` 和 `pnpm validate`。将安装包、依赖清单、锁文件和生成的网站一同提交。回退时从同一提交恢复这四项，再按锁文件重新安装。

[course-template.json](course-template.json) 配置课程目录、教材内容源路径和代码检查命令。各课程自己的测试工具负责实际行为验证和未完成练习判定。

```sh
pnpm course:check
pnpm course:build
pnpm course:verify
pnpm course:test --unit lesson-01
pnpm course:test --unit data-structures
pnpm course:test
```

内容检查及生成网站校验均为只读，不执行学习者代码。最后一条命令运行配置的离线参考代码、数据结构和学习者测试。内容或公共模板变化后重新构建，并随内容一同提交生成的 `site/`。维护阅读器时请勿直接修改生成资源或学习者练习目录。

## 仓库结构

`src/` 下的路径以练习目录为基准。课程仓库提供共享支持模块与测试契约。

- [site/index.html](site/index.html) 是生成的课程首页；`course/index.html` 是入口链接，`course-template.json` 定义课程路线。`course/lessons/` 存放 24 节课的代码、解释、输出、排错、变式练习、三层提示、测验和验收。`course/reference/` 存放 6 份可打印的速查资料。`site/assets/` 存放生成的公共阅读器资源，`course/getting-started.html` 存放开始学习及阶段验收指南。
- `src/agent/` 存放逐步演进的个人实现。按对应课的进度添加文件。
- `src/examples/` 存放当前课的观察脚本、断言和模拟实现。仓库提供该目录的类型检查配置。
- `src/sandbox/` 存放临时实验，使用严格且不输出构建产物的 Node.js 配置。
- `docs/` 存放课程使命、维护说明、术语、资源和设计。`docs/learning-records/` 记录学习背景和已验证的进度。`docs/adr/` 保留决策历史。
- `support/` 提供认证、两个 provider 的传输实现和 Decision schema。
- `tests/agent.test.ts` 检查每课的行为和公开契约。其中的协议类型供测试使用。实现练习时保留这些验收检查。
- `scripts/` 提供预览、结构检查、HTML 示例验证、单课验收和阶段验收。
- 可选的个人练习目录可在 `legacy-exercises/foundations.ts` 保存旧版基础练习。

旧版课程与 Pi 导读可通过 Git 标签 `course-v1-before-agent-only-refactor` 查阅。原有完整参考解答保存在标签 `reference-solution-v1`。

课程约定见[使命](docs/MISSION.md)、[维护说明](docs/NOTES.md)和[上下文](docs/CONTEXT.md)，辅助材料见[资源](docs/RESOURCES.md)和[设计](docs/design.md)。
