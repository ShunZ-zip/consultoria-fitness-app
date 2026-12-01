import routes from "fisiq:routes";
import { withSitesDatabase } from "./server/sites-database";
import { json } from "./server/http";

type RouteHandler = (request: Request, context: { params: Promise<Record<string, string>> }) => Promise<Response>;
type Endpoint = [segments: string[], methods: Record<string, RouteHandler>];

interface Environment {
  DATABASE_URL?: string;
  ASSETS: { fetch(request: Request): Promise<Response> };
}

function matchApi(pathname: string) {
  const segments = pathname.slice("/api/".length).split("/").filter(Boolean);
  for (const [pattern, methods] of routes as Endpoint[]) {
    if (segments.length !== pattern.length) continue;
    if (!pattern.every((part, index) => part.startsWith("[") || part === segments[index])) continue;
    const params = Object.fromEntries(pattern.flatMap((part, index) => (
      part.startsWith("[") ? [[part.slice(1, -1), decodeURIComponent(segments[index])]] : []
    )));
    return { methods, params };
  }
  return null;
}

async function serveApi(request: Request, url: URL, env: Environment) {
  let endpoint;
  try {
    endpoint = matchApi(url.pathname);
  } catch {
    return json({ error: "Endereço inválido" }, 400);
  }
  if (!endpoint) return json({ error: "Não encontrado" }, 404);
  const handler = endpoint.methods[request.method];
  if (!handler) return json({ error: "Método não permitido" }, 405, { allow: Object.keys(endpoint.methods).join(", ") });

  const mutating = request.method !== "GET" && request.method !== "HEAD";
  const origin = request.headers.get("origin");
  if (mutating && origin && origin !== url.origin) return json({ error: "Origem não autorizada" }, 403);
  if (!env.DATABASE_URL) return json({ error: "Banco de dados ainda não configurado" }, 503);
  return withSitesDatabase(env.DATABASE_URL, () => handler(request, { params: Promise.resolve(endpoint.params) }));
}

export default {
  async fetch(request: Request, env: Environment): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      const response = await serveApi(request, url, env);
      const headers = new Headers(response.headers);
      headers.set("cache-control", "private, no-store");
      return new Response(response.body, { status: response.status, headers });
    }
    if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405 });

    const acceptsHtml = request.headers.get("accept")?.includes("text/html") ?? false;
    if (url.pathname === "/" || acceptsHtml) {
      const shellRequest = new Request(new URL("/index.html", url), { method: request.method, headers: request.headers });
      return env.ASSETS.fetch(shellRequest);
    }
    return env.ASSETS.fetch(request);
  },
};
