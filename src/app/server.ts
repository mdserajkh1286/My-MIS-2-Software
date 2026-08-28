import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { AuthError, bootstrapAdmin, createUser, getAuthenticatedUser, login, logout } from "../auth/index.ts";
import { checkIntegrity, migrate, openDatabase } from "../db/index.ts";
import { getReportTemplate, listReportTemplates } from "../reports/index.ts";
import { createUnion, listAccessibleUnions } from "../unions/index.ts";

const projectRoot = join(fileURLToPath(new URL("../..", import.meta.url)));
const publicDir = join(projectRoot, "src", "app", "public");
const dbPath = process.env.MIS_DB_PATH ?? join(projectRoot, "data", "mis.sqlite");
const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const db = openDatabase(dbPath);
migrate(db);

type JsonObject = Record<string, unknown>;

function sendJson(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  response.end(JSON.stringify(body));
}

function sendFile(response: ServerResponse, fileName: string, contentType: string): void {
  const filePath = join(publicDir, fileName);
  if (!existsSync(filePath)) return sendJson(response, 404, { error: "Not found" });
  response.writeHead(200, { "Content-Type": contentType, "X-Content-Type-Options": "nosniff" });
  response.end(readFileSync(filePath));
}

function getCookie(request: IncomingMessage, name: string): string | null {
  const value = request.headers.cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1);
  return value ? decodeURIComponent(value) : null;
}

function sessionId(request: IncomingMessage): string {
  const value = getCookie(request, "mis_session");
  if (!value) throw new AuthError("UNAUTHORIZED", "Not authenticated");
  return value;
}

async function readJson(request: IncomingMessage): Promise<JsonObject> {
  const chunks: Buffer[] = [];
  let length = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    length += buffer.length;
    if (length > 16_384) throw new AuthError("VALIDATION", "Request body is too large");
    chunks.push(buffer);
  }
  try {
    const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    return parsed as JsonObject;
  } catch {
    throw new AuthError("VALIDATION", "Request body must be a JSON object");
  }
}

function stringField(body: JsonObject, field: string): string {
  const value = body[field];
  if (typeof value !== "string" || value.trim().length === 0) throw new AuthError("VALIDATION", `${field} is required`);
  return value.trim();
}

function adminExists(): boolean {
  return (db.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number }).count > 0;
}

function setSessionCookie(response: ServerResponse, id: string): void {
  response.setHeader("Set-Cookie", `mis_session=${encodeURIComponent(id)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400`);
}

function clearSessionCookie(response: ServerResponse): void {
  response.setHeader("Set-Cookie", "mis_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0");
}

function apiError(response: ServerResponse, error: unknown): void {
  if (error instanceof AuthError) {
    const status = error.code === "UNAUTHORIZED" || error.code === "SESSION_EXPIRED" ? 401 : error.code === "FORBIDDEN" ? 403 : error.code === "NOT_FOUND" ? 404 : 400;
    return sendJson(response, status, { error: error.message, code: error.code });
  }
  console.error(error);
  sendJson(response, 500, { error: "Internal server error" });
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", "http://localhost");
    if (request.method === "GET" && url.pathname === "/api/health") return sendJson(response, 200, { status: "ok", database: checkIntegrity(db), migrations: true });
    if (request.method === "GET" && url.pathname === "/api/setup-status") return sendJson(response, 200, { setupRequired: !adminExists() });
    if (request.method === "POST" && url.pathname === "/api/setup") {
      if (adminExists()) throw new AuthError("FORBIDDEN", "Initial administrator already exists");
      const body = await readJson(request);
      const username = stringField(body, "username");
      const user = await bootstrapAdmin(db, { username, password: stringField(body, "password") });
      const result = await login(db, username, stringField(body, "password"));
      setSessionCookie(response, result.session.id);
      return sendJson(response, 201, { user });
    }
    if (request.method === "POST" && url.pathname === "/api/login") {
      const body = await readJson(request);
      const result = await login(db, stringField(body, "username"), stringField(body, "password"));
      setSessionCookie(response, result.session.id);
      return sendJson(response, 200, { user: result.user });
    }
    if (request.method === "POST" && url.pathname === "/api/logout") {
      logout(db, sessionId(request));
      clearSessionCookie(response);
      return sendJson(response, 200, { ok: true });
    }
    if (request.method === "GET" && url.pathname === "/api/me") return sendJson(response, 200, { user: getAuthenticatedUser(db, sessionId(request)) });
    if (request.method === "GET" && url.pathname === "/api/unions") return sendJson(response, 200, { unions: listAccessibleUnions(db, sessionId(request)) });
    if (request.method === "POST" && url.pathname === "/api/unions") {
      const body = await readJson(request);
      return sendJson(response, 201, { union: createUnion(db, sessionId(request), stringField(body, "name")) });
    }
    if (request.method === "POST" && url.pathname === "/api/users") {
      const body = await readJson(request);
      const role = stringField(body, "role");
      if (role !== "admin" && role !== "union_user") throw new AuthError("VALIDATION", "Invalid role");
      const unionId = role === "union_user" ? stringField(body, "unionId") : null;
      return sendJson(response, 201, { user: await createUser(db, sessionId(request), { username: stringField(body, "username"), password: stringField(body, "password"), role, unionId }) });
    }
    if (request.method === "GET" && url.pathname === "/api/reports") {
      getAuthenticatedUser(db, sessionId(request));
      return sendJson(response, 200, { sheets: listReportTemplates() });
    }
    if (request.method === "GET" && /^\/api\/reports\/P(?:10|[1-9])$/.test(url.pathname)) {
      getAuthenticatedUser(db, sessionId(request));
      const id = url.pathname.split("/").pop();
      const template = id ? getReportTemplate(id) : null;
      if (!template) throw new AuthError("NOT_FOUND", "Report template not found");
      return sendJson(response, 200, template);
    }
    if (request.method === "GET" && url.pathname === "/app.js") return sendFile(response, "app.js", "text/javascript; charset=utf-8");
    if (request.method === "GET" && url.pathname === "/styles.css") return sendFile(response, "styles.css", "text/css; charset=utf-8");
    if (request.method === "GET" && url.pathname === "/") return sendFile(response, "index.html", "text/html; charset=utf-8");
    sendJson(response, 404, { error: "Not found" });
  } catch (error) {
    apiError(response, error);
  }
});

server.listen(port, "127.0.0.1", () => console.log(`MIS application is running at http://127.0.0.1:${port}`));
for (const signal of ["SIGINT", "SIGTERM"] as const) process.once(signal, () => server.close(() => { db.close(); process.exit(0); }));
