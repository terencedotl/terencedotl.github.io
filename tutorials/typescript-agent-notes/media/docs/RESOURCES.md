# Agent Resources
事实优先查一手文档；课程自定义 JSON 决策协议与 Provider 原生协议必须区分。2026-10-04 改为本应用 ChatGPT OAuth 直接接入；认证、推理与工具行为分别验收。

## 本地入口

- [课程首页](../course/index.html) — 24 课位于 `course/lessons/`，6 份速查位于 `course/reference/`。
- [README](../README.md) — 开课命令、源码放置与类型检查入口。
- [维护规则](./NOTES.md)、[课程术语](./CONTEXT.md)、[设计约定](./design.md) — 当前文档集中在 `docs/`，学习记录在 `docs/learning-records/`；历史验收不是当前验证证据。

## Knowledge
- [OpenAI registration and sign-in](https://developers.openai.com/siwc/token-sharing-open-source/sign-in) — 本应用动态注册、名称、host、PKCE、issued ID、OIDC 验证与私有保存；第一课只运行，第 20 课拆解。
- [OpenAI models and inference](https://developers.openai.com/siwc/token-sharing-open-source/models-and-inference) — 使用获准 OAuth token、当前账户模型目录、公开 Responses 与 completed 条件。
- [OpenAI preview limitations](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations) — 必须 store:false / stream:true，HTTP 完整上下文与不支持的参数；不混用旧 backend-api。
- [Sign in with ChatGPT example](https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt) — 官方 DevKit 导读；@siwc/local 在本次 npm 查询返回 404，课程未假设它是可安装依赖。
- [DeepSeek first API call](https://api-docs.deepseek.com/) — 本次核对的独立 API key、OpenAI SDK baseURL 与 deepseek-flash；模型可通过配置替换。搜索结果中的 /guides/codex 已返回 404，使用当前官方首页。
- [DeepSeek JSON Output](https://api-docs.deepseek.com/guides/json_mode/) — json_object、格式提示、空内容和截断检查；第 20 课。
- [DeepSeek thinking mode](https://api-docs.deepseek.com/guides/thinking_mode/) — 本课程使用 disabled，暂不引入原生工具的 reasoning_content 协议；第 20 课。
- [OpenAI conversation state](https://developers.openai.com/api/docs/guides/conversation-state) — 消息、历史与服务端会话；第 02、03、10 课。
- [OpenAI function calling](https://developers.openai.com/api/docs/guides/function-calling) — 请求、执行、关联结果和再次请求；第 06–11 课。
- [OpenAI structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs) — 格式约束与语义正确性的区别；第 06 课。
- [OpenAI Responses](https://developers.openai.com/api/reference/typescript/resources/responses/methods/create) — SDK 请求类型；ChatGPT OAuth route 仍须遵守其特定限制，不从 CLI 提取令牌。
- [Node 24 fs](https://nodejs.org/download/release/latest-v24.x/docs/api/fs.html) — JSON 文件、错误、rename；第 03、04、16 课。
- [Node 24 readline](https://nodejs.org/download/release/latest-v24.x/docs/api/readline.html) — 串行 CLI 与关闭；第 02 课。
- [Node 24 AbortSignal](https://nodejs.org/download/release/latest-v24.x/docs/api/globals.html#class-abortsignal) — 取消传播，不等于撤销已发生操作；第 14 课。
- [Node 24 tests](https://nodejs.org/download/release/latest-v24.x/docs/api/test.html) — 确定性 fixture、临时路径与回归；第 19、24 课。
- [Agent Skills specification](https://agentskills.io/specification) — SKILL.md 元数据与渐进披露；第 21 课。
- [MCP tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) — 协议快照中的工具、结果、错误与审批；第 22 课。
- [MCP TypeScript SDK v2](https://ts.sdk.modelcontextprotocol.io/v2/) — 本课程已锁定 client 2.0.0，先完成离线桥接，再验证真实连接。
- [YAML API](https://eemeli.org/yaml/) — 解析 Skill 元数据，不手写完整 YAML parser。

## Wisdom (Communities)
- [OpenAI Developer Community](https://community.openai.com/) — 用脱敏最小请求讨论 Provider 行为，不上传账户凭据。
- [MCP GitHub discussions](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions) — 核对协议边界和互操作问题；不是授权依据。

## Gaps
- 新 OAuth、账户额度和 DeepSeek 真实调用未自动执行，须在用户授权后单独验收。
- 离线 fixture 不验证真实模型质量、外部 MCP、跨平台权限或断电耐久性，必须补单独证据。
