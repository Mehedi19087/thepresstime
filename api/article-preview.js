import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { sendArticlePage } from "../src/lib/article-page.server.js";

export default async function handler(request, response) {
  const articleSlug = request.query?.articleSlug;
  if (!["GET", "HEAD"].includes(request.method) || typeof articleSlug !== "string") {
    response.writeHead(404);
    return response.end();
  }

  const html = await readFile(resolve("dist/index.html"), "utf8");
  await sendArticlePage(request, response, html, articleSlug);
}
