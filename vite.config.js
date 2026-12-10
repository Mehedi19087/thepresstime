import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";
import { API_BASE, TENANT_SLUG } from "./src/lib/news-config.js";
import { sendArticlePage } from "./src/lib/article-page.server.js";
import vercelConfig from "./vercel.json" with { type: "json" };

const newsRoutes = vercelConfig.routes
  .filter((route) => route.dest?.startsWith("https://"))
  .map(({ src, methods }) => ({ path: new RegExp(src), method: methods[0] }));
const articleRoute = new RegExp(vercelConfig.routes.find(({ dest }) =>
  dest?.startsWith("/api/article-preview?")
).src);

function articlePreviews(config) {
  function install(server, preview) {
    server.middlewares.use(async (request, response, next) => {
      const { pathname } = new URL(request.url, "http://localhost");
      const match = pathname.match(articleRoute);
      if (!match || !["GET", "HEAD"].includes(request.method)) return next();

      try {
        const file = preview ? `${server.config.build.outDir}/index.html` : "index.html";
        let html = await readFile(file, "utf8");
        if (!preview) html = await server.transformIndexHtml(pathname, html);
        await sendArticlePage(request, response, html, match[1], config);
      } catch (error) {
        next(error);
      }
    });
  }

  return {
    name: "article-previews",
    configureServer: (server) => install(server, false),
    configurePreviewServer: (server) => install(server, true),
  };
}

// Mirror the public API rewrites during local development and preview.
function publicNewsProxy(tenant) {
  function install(server) {
    server.middlewares.use((request, response, next) => {
      const url = new URL(request.url, "http://localhost");
      if (!/^\/api\/news(?:\/|$)/.test(url.pathname)) return next();

      const route = newsRoutes.find(({ path, method }) =>
        method === request.method && path.test(url.pathname)
      );
      if (!route) {
        response.writeHead(404, { "Content-Type": "application/json" });
        return response.end(JSON.stringify({ detail: "Not found" }));
      }
      const origin = request.headers.origin;
      const expectedOrigin = `${request.socket.encrypted ? "https" : "http"}://${request.headers.host}`;
      if (request.method === "POST" && origin && origin !== expectedOrigin) {
        response.writeHead(403, { "Content-Type": "application/json" });
        return response.end(JSON.stringify({ detail: "Invalid origin" }));
      }

      const [, path] = url.pathname.match(route.path);
      request.url = `/api/news/${path}/${url.search}`;
      request.headers["x-tenant-slug"] = tenant;
      delete request.headers.authorization;
      delete request.headers.cookie;
      if (request.method === "POST") delete request.headers.origin;
      next();
    });
  }

  return { name: "public-news-proxy", configureServer: install, configurePreviewServer: install };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ["NEWS_", "NEXT_PUBLIC_NEWS_"]);
  const target = (env.NEWS_API_BASE_URL || API_BASE).replace(/\/+$/, "");
  const tenant = env.NEWS_TENANT_SLUG || TENANT_SLUG;

  return {
    plugins: [
      react(),
      tailwindcss(),
      articlePreviews({ apiBase: target, tenant }),
      publicNewsProxy(tenant),
      {
        name: "preconnect-to-news-api",
        transformIndexHtml: () => [{
          tag: "link",
          attrs: { rel: "preconnect", href: new URL(target).origin, crossorigin: "" },
          injectTo: "head",
        }],
      },
    ],
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    define: Object.fromEntries(
      ["NEWS_API_BASE_URL", "NEWS_TENANT_SLUG", "NEXT_PUBLIC_NEWS_API_BASE_URL", "NEXT_PUBLIC_NEWS_TENANT_SLUG"]
        .map((key) => [`import.meta.env.${key}`, JSON.stringify(env[key] || "")])
    ),
    server: {
      port: 3000,
      proxy: { "/api/news/": { target, changeOrigin: true } },
    },
  };
});
