import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { build as bundleServer } from "esbuild";
import { build as bundleClient } from "vite";

const apiDirectory = resolve("src/app/api");
const apiModules = (await readdir(apiDirectory, { recursive: true }))
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => file.endsWith("/route.ts"))
  .map((file) => ({ file, segments: file.slice(0, -"/route.ts".length).split("/") }))
  .sort((a, b) => Number(a.segments.some((part) => part.startsWith("["))) -
    Number(b.segments.some((part) => part.startsWith("["))));

const imports = [];
const endpoints = [];
for (const { file, segments } of apiModules) {
  const path = resolve(apiDirectory, file);
  const code = await readFile(path, "utf8");
  const methods = [...code.matchAll(/^export (?:const |(?:async )?function )(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b/gm)].map((match) => match[1]);
  if (!methods.length) throw new Error(`Nenhum método reconhecido em ${file}`);
  const name = `route${imports.length}`;
  imports.push(`import * as ${name} from ${JSON.stringify(path)};`);
  endpoints.push(`[${JSON.stringify(segments)}, {${methods.map((method) => `${method}: ${name}.${method}`).join(", ")}}]`);
}

await bundleClient({ logLevel: "error" });
await bundleServer({
  entryPoints: ["src/sites-worker.ts"],
  outfile: "dist/server/index.js",
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  minify: true,
  external: ["node:*", "cloudflare:*"],
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{
    name: "fisiq-sites-runtime",
    setup(plugin) {
      plugin.onResolve({ filter: /^fisiq:routes$/ }, () => ({ path: "routes", namespace: "fisiq" }));
      plugin.onLoad({ filter: /^routes$/, namespace: "fisiq" }, () => ({
        contents: imports.join("\n") + "\nexport default [" + endpoints.join(",\n") + "];",
        resolveDir: apiDirectory,
        loader: "js",
      }));
      plugin.onResolve({ filter: /^\.\/db$/ }, ({ importer }) => {
        if (dirname(importer) === resolve("src/server")) return { path: resolve("src/server/sites-database.ts") };
      });
    },
  }],
});

await writeFile("dist/server/wrangler.json", JSON.stringify({
  name: "fisiq",
  main: "./index.js",
  compatibility_date: "2026-08-04",
  assets: { directory: "../client", binding: "ASSETS", run_worker_first: true, html_handling: "none" },
}, null, 2) + "\n");

await mkdir("dist/.openai", { recursive: true });
await writeFile("dist/.openai/hosting.json", await readFile(".openai/hosting.json"));
console.log(`FisIQ preparado com ${endpoints.length} rotas de API.`);
