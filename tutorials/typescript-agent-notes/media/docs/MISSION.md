# Mission: 从单轮 bot 亲手构建可靠 Agent

## Why
把一个仅能回答当前输入的对话 bot，沿同一个项目逐步升级为能使用历史、长期 Memory 和工具、能在失败与重启后继续工作的 Agent。TypeScript 语言基础由独立的 Typescript-Startup 覆盖，本项目只教 Agent。

## Success looks like
- 第 01 课用离线模型掌握单轮 bot。课程预先提供认证模块，第 20 课单独选做真实连接。
- 每一课都能指出本次增加的能力、模型真正收到的消息及仍未实现的能力。
- 能区分会话历史、会话持久化、经同意的长期记忆和检索文档。
- 能手写工具验证、结果回传、有预算的行动循环、写审批、幂等性、取消和恢复。
- 能通过确定性行为测试与轨迹解释正确性，而不是仅凭最终回答猜测。
- 能在同一 Agent 上接入 Skills、MCP 和带来源检索，通过最终离线验收并单独记录真实连接证据。

## Constraints
- 24 节中文长课；英文契约与程序输出；每课只增加一项能力，优先做完再扩展。
- `course/` 下的 HTML 为教学源；学习者按课在 `src/agent/` 创建持续演进的 Agent／Lab 文件、类型与实现，不预置 TODO、完整接口集或未来模块。观察、断言与 fake 放 `src/examples/`，临时试写放 `src/sandbox/`；后两者仅提供检查配置，不预置后续 `.ts` 答案。
- HTML 必须包含完整分步代码、运行命令、预期观察与排错，而不只是列出待实现目标；跟做与独立变式练习分开。
- 代码优先：正文直接进入当前实现，解释紧邻对应代码；删除重复任务、回忆、能力宣言和独立概念铺垫。仅保留必需的准备命令与文件修改说明，验收与资料后置。
- Node 24.12+ LTS、TypeScript 7、pnpm；严格配置直接提供，不再开语言课。
- 默认 Codex／ChatGPT OAuth 接入由 support 预先实现，不读取 Codex CLI 或 Pi 凭据；第 20 课仅讲 Codex 与 DeepSeek 两种 provider 的认证和传输差异。
- 同一 CLI、同一消息与工具边界；离线验收不调用真实模型。
- 维护 Markdown 集中在 `docs/`，学习记录在 `docs/learning-records/`，只写已声明背景或有答案、解释、运行证据的学习成果；目录规则见 [NOTES.md](./NOTES.md)，历史验收与 ADR 不改写为当前路径。

## Out of scope
- 本仓库的 TypeScript 基础、Next.js、React、账号、云同步和在线进度。
- 主线中的多 Agent、Docker、分布式任务队列、向量数据库与商店发布。
- 把 Codex 自带的执行循环当成学习者手写 Agent，或把一次 smoke 当作安全证明。
