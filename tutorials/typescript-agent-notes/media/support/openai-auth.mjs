import { randomBytes, createHash, randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { mkdir, readFile, writeFile, rename, unlink, open } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { createRemoteJWKSet, jwtVerify } from "jose";

export const AUTH = Object.freeze({
  issuer: "https://auth.openai.com",
  authorize: "https://auth.openai.com/api/accounts/authorize",
  token: "https://auth.openai.com/api/accounts/oauth/token",
  resource: "https://api.openai.com/v1",
  bootstrap: "dynamic_agent_client",
  appName: "Typescript Agent Notes",
  directScope: "chatgpt.tokens.use.direct",
  scopes: "openid profile email offline_access resource.invoke chatgpt.tokens.use.direct",
  callbackPath: "/auth/callback",
  timeoutMs: 180_000,
  refreshMarginMs: 180_000,
});
const jwks = createRemoteJWKSet(new URL("https://auth.openai.com/.well-known/jwks.json"));
const random = () => randomBytes(32).toString("base64url");
const nonempty = (value) => typeof value === "string" && value.trim().length > 0;

// 只管理本应用自己的单账户连接，不读取 Codex CLI / Pi 的认证文件。
export function authFile() {
  return join(homedir(), ".config", "typescript-agent-notes", "openai.json");
}
export async function readAuth(file = authFile()) {
  let raw;
  try { raw = await readFile(file, "utf8"); }
  catch (error) { if (error.code === "ENOENT") return undefined; throw error; }
  let value;
  try { value = JSON.parse(raw); } catch { throw new Error("Invalid app authentication file; reconnect ChatGPT"); }
  if (!value || typeof value !== "object" || Array.isArray(value) || !nonempty(value.hostId)) {
    throw new Error("Invalid app authentication file; reconnect ChatGPT");
  }
  return value;
}
export async function saveAuth(file, value) {
  await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  const temporary = file + "." + randomUUID() + ".tmp";
  try {
    await writeFile(temporary, JSON.stringify(value) + "\n", { mode: 0o600, flag: "wx" });
    await rename(temporary, file);
  } finally {
    await unlink(temporary).catch((error) => { if (error.code !== "ENOENT") throw error; });
  }
}
async function exclusive(file, work) {
  await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  let lock;
  try { lock = await open(file + ".lock", "wx", 0o600); }
  catch (error) {
    if (error.code === "EEXIST") throw new Error("Authentication is busy in another process; retry after it finishes");
    throw error;
  }
  try { return await work(); }
  finally { await lock.close(); await unlink(file + ".lock"); }
}
export function authorizationUrl(registration, redirectUri, pending) {
  const url = new URL(AUTH.authorize);
  const params = {
    client_id: registration.clientId ?? AUTH.bootstrap,
    ext_agent_host_id: registration.hostId,
    response_type: "code", redirect_uri: redirectUri,
    resource: AUTH.resource, scope: AUTH.scopes,
    state: pending.state, nonce: pending.nonce,
    code_challenge: createHash("sha256").update(pending.verifier).digest("base64url"),
    code_challenge_method: "S256",
  };
  if (!registration.clientId) params.agent_name_hint = AUTH.appName;
  // 不把 id_token_hint 放入可显示的 URL，返回登录使用账户选择界面。
  url.search = new URLSearchParams(params).toString();
  return url.toString();
}
export function parseCallback(url, state, clientId) {
  if (url.searchParams.get("state") !== state) throw new Error("OAuth state mismatch");
  if (url.searchParams.has("error")) throw new Error("ChatGPT authorization was denied or failed");
  const code = url.searchParams.get("code");
  const issued = url.searchParams.get("client_id") ?? clientId;
  if (!nonempty(code) || !nonempty(issued) || issued === AUTH.bootstrap) throw new Error("Incomplete OAuth registration callback");
  if (clientId && issued !== clientId) throw new Error("OAuth registration changed; selected connection was not replaced");
  return { code, clientId: issued };
}
export async function startCallback(state, clientId, signal) {
  signal.throwIfAborted();
  let finish, fail, accepted = false;
  const result = new Promise((resolve, reject) => { finish = resolve; fail = reject; });
  // 提前挂接 rejection handler，浏览器启动失败或预取消也不会产生未处理拒绝。
  result.catch(() => {});
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? "/", "http://127.0.0.1");
    if (request.method !== "GET" || url.pathname !== AUTH.callbackPath) { response.writeHead(404).end(); return; }
    if (accepted) { response.writeHead(409).end("Already handled"); return; }
    try {
      const callback = parseCallback(url, state, clientId);
      accepted = true;
      response.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end("Authorization received. Return to your terminal for verification.");
      finish(callback);
    } catch (error) {
      response.writeHead(400, { "Content-Type": "text/plain" }).end("Authorization callback rejected.");
      // 不匹配的外来回调不终止当前登录；拒绝授权则结束它。
      if (url.searchParams.get("state") === state && url.searchParams.has("error")) fail(error);
    }
  });
  const abort = () => fail(signal.reason);
  signal.addEventListener("abort", abort, { once: true });
  try {
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", () => { server.off("error", reject); resolve(); });
    });
    server.on("error", fail);
    if (signal.aborted) abort();
  } catch (error) { signal.removeEventListener("abort", abort); server.close(); throw error; }
  return {
    redirectUri: `http://127.0.0.1:${server.address().port}${AUTH.callbackPath}`,
    result,
    async close() {
      signal.removeEventListener("abort", abort);
      await new Promise((resolve) => { server.close(resolve); server.closeAllConnections(); });
    },
  };
}
async function tokenRequest(params, signal, fetcher = fetch) {
  const response = await fetcher(AUTH.token, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ ...params, resource: AUTH.resource }), signal,
  });
  if (!response.ok) throw new Error(`OpenAI authorization failed (HTTP ${response.status}); reconnect ChatGPT`);
  try { return await response.json(); } catch { throw new Error("Invalid OAuth token response"); }
}
export async function verifyIdentity(idToken, clientId, nonce, keySet = jwks) {
  const { payload } = await jwtVerify(idToken, keySet, {
    issuer: AUTH.issuer, audience: clientId, algorithms: ["RS256"],
    requiredClaims: ["sub", "exp", "iat"],
  });
  if (!nonempty(payload.sub) || (nonce !== undefined && payload.nonce !== nonce)) throw new Error("Invalid OAuth identity or nonce");
  return { subject: payload.sub, issuer: payload.iss };
}
function credentials(token, registration, identity, now) {
  if (!token || !nonempty(token.access_token) || !nonempty(token.refresh_token) ||
      typeof token.token_type !== "string" || token.token_type.toLowerCase() !== "bearer" ||
      !Number.isFinite(token.expires_in) || token.expires_in <= 0 || !nonempty(token.scope)) throw new Error("Invalid OAuth token response");
  const scopes = token.scope.split(/\s+/);
  if (!scopes.includes(AUTH.directScope)) throw new Error("ChatGPT plan usage was not granted; reconnect and enable it");
  return { ...registration, ...identity, scopes, accessToken: token.access_token,
    refreshToken: token.refresh_token, expiresAt: now() + token.expires_in * 1000 };
}
export async function login({ file = authFile(), openBrowser, signal, fetcher = fetch, keySet = jwks, now = Date.now } = {}) {
  if (typeof openBrowser !== "function") throw new Error("Browser opener is required");
  signal?.throwIfAborted();
  return exclusive(file, async () => {
    const stored = await readAuth(file) ?? { hostId: "urn:uuid:" + randomUUID() };
    await saveAuth(file, stored);
    const pending = { state: random(), nonce: random(), verifier: random() };
    const combined = AbortSignal.any([AbortSignal.timeout(AUTH.timeoutMs), ...(signal ? [signal] : [])]);
    const callback = await startCallback(pending.state, stored.clientId, combined);
    try {
      combined.throwIfAborted();
      await openBrowser(authorizationUrl(stored, callback.redirectUri, pending));
      const result = await callback.result;
      const registration = { ...stored, clientId: result.clientId };
      // 首次注册先保留 issued ID，code 过期后可重新授权，不重复创建注册。
      if (!stored.clientId) await saveAuth(file, registration);
      const token = await tokenRequest({ grant_type: "authorization_code", client_id: result.clientId,
        code: result.code, code_verifier: pending.verifier, redirect_uri: callback.redirectUri }, combined, fetcher);
      const identity = await verifyIdentity(token.id_token, result.clientId, pending.nonce, keySet);
      if (stored.subject && stored.subject !== identity.subject) throw new Error("OAuth account changed; selected connection was not replaced");
      combined.throwIfAborted();
      await saveAuth(file, credentials(token, registration, identity, now));
      return { connected: true, planUsage: true };
    } finally { await callback.close(); }
  });
}
export async function accessToken({ file = authFile(), signal, fetcher = fetch, keySet = jwks, now = Date.now } = {}) {
  signal?.throwIfAborted();
  const stored = await readAuth(file);
  if (!stored?.accessToken || !stored.clientId || !stored.subject || !stored.scopes?.includes(AUTH.directScope)) throw new Error("Run pnpm auth:login and grant ChatGPT plan usage first");
  if (stored.expiresAt > now() + AUTH.refreshMarginMs) return stored.accessToken;
  return exclusive(file, async () => {
    const current = await readAuth(file);
    if (!current?.refreshToken) throw new Error("Run pnpm auth:login first");
    if (current.expiresAt > now() + AUTH.refreshMarginMs) return current.accessToken;
    const timeout = AbortSignal.any([AbortSignal.timeout(30_000), ...(signal ? [signal] : [])]);
    const token = await tokenRequest({ grant_type: "refresh_token", client_id: current.clientId, refresh_token: current.refreshToken }, timeout, fetcher);
    // 刷新可能不返回 ID token；如果返回，仍验证其签名和同一账户身份。
    const identity = token.id_token ? await verifyIdentity(token.id_token, current.clientId, undefined, keySet) : { subject: current.subject, issuer: current.issuer };
    if (identity.subject !== current.subject) throw new Error("OAuth account changed during refresh");
    timeout.throwIfAborted();
    const next = credentials(token, current, identity, now);
    await saveAuth(file, next);
    return next.accessToken;
  });
}
export async function authStatus(file = authFile()) {
  const stored = await readAuth(file);
  return { connected: Boolean(stored?.accessToken), planUsage: Boolean(stored?.accessToken && stored.scopes?.includes(AUTH.directScope)),
    expiresAt: stored?.accessToken ? stored.expiresAt : null };
}
export async function logout(file = authFile()) {
  await exclusive(file, async () => {
    const stored = await readAuth(file);
    if (stored) await saveAuth(file, { hostId: stored.hostId, clientId: stored.clientId, subject: stored.subject, issuer: stored.issuer });
  });
}
