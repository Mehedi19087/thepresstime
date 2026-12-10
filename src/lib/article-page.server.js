import { articleMetaTags, getArticleMetadata } from "./article-metadata.js";
import { getArticle } from "./news.js";

const htmlEntities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => htmlEntities[character]);

export async function renderArticlePage(html, id, config) {
  const { article, notFound } = await getArticle(id, AbortSignal.timeout(4000), config);
  if (!article) return { html, status: notFound ? 404 : 200 };

  const metadata = getArticleMetadata(article, id);
  const tags = articleMetaTags(metadata).map((attributes) => {
    const markup = Object.entries(attributes).map(([name, value]) => `${name}="${escapeHtml(value)}"`).join(" ");
    return `<meta ${markup} data-article-metadata>`;
  });
  tags.push(`<link rel="canonical" href="${escapeHtml(metadata.articleUrl)}" data-article-metadata>`);

  return {
    status: 200,
    html: html
      .replace(/<title>([^<]*)<\/title>/, (_, original) =>
        `<title data-default="${escapeHtml(original)}">${escapeHtml(metadata.title)}</title>`)
      .replace(/<meta name="description" content="([^"]*)"\s*\/?>/, (_, original) =>
        `<meta name="description" content="${escapeHtml(metadata.description)}" data-default="${escapeHtml(original)}">`)
      .replace("</head>", () => `    ${tags.join("\n    ")}\n  </head>`),
  };
}

export async function sendArticlePage(request, response, html, id, config) {
  const page = await renderArticlePage(html, id, config);
  response.writeHead(page.status, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(request.method === "HEAD" ? undefined : page.html);
}
