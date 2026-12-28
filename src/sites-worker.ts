import routes from "fisiq:routes";
import { withSitesDatabase } from "./server/sites-database";
import { json } from "./server/http";
import { OG_IMAGE, robotsTxt, sitemapXml } from "./lib/seo";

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

    // O domínio só é conhecido na hora do pedido, então os endereços absolutos são montados aqui.
    if (url.pathname === "/robots.txt") return new Response(robotsTxt(url.origin), { headers: { "content-type": "text/plain; charset=utf-8" } });
    if (url.pathname === "/sitemap.xml") return new Response(sitemapXml(url.origin), { headers: { "content-type": "application/xml; charset=utf-8" } });

    const acceptsHtml = request.headers.get("accept")?.includes("text/html") ?? false;
    if (url.pathname === "/" || acceptsHtml) {
      const shellRequest = new Request(new URL("/index.html", url), { method: request.method, headers: request.headers });
      const shell = await env.ASSETS.fetch(shellRequest);
      if (!shell.ok || !shell.headers.get("content-type")?.includes("text/html")) return shell;
      const html = (await shell.text()).replace(`content="${OG_IMAGE}"`, `content="${url.origin}${OG_IMAGE}"`);
      const headers = new Headers(shell.headers);
      for (const name of ["content-length", "content-encoding", "etag"]) headers.delete(name);
      return new Response(request.method === "HEAD" ? null : html, { status: shell.status, headers });
    }
    return env.ASSETS.fetch(request);
  },
};
