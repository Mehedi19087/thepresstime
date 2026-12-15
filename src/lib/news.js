import { normalizeArticle, decodeSegment } from "./news-format.js";
import { categoryOrder, DEFAULT_TPT_CATEGORIES } from "./navigation.js";
import { API_BASE, TENANT_SLUG } from "./news-config.js";

const ARTICLE_CACHE_TTL_MS = 60_000;
const ARTICLE_CACHE_MAX = 40;
const articleDetailCache = new Map();
const articleInflight = new Map();

function isSameOriginBrowserProxy(apiBase, tenant) {
  return (
    typeof window !== "undefined" &&
    typeof window.location !== "undefined" &&
    apiBase === API_BASE &&
    tenant === TENANT_SLUG
  );
}

export async function newsRequest(
  path,
  options = {},
  { apiBase = API_BASE, tenant = TENANT_SLUG } = {}
) {
  const useProxy = isSameOriginBrowserProxy(apiBase, tenant);
  const url = useProxy ? `/api/news/${path}` : `${apiBase}/api/news/${path}`;
  const isPost = String(options.method || "GET").toUpperCase() === "POST";
  if (useProxy && !isPost && typeof window !== "undefined" && window.__TPT_PRELOAD__?.[path]) {
    const preloadPromise = window.__TPT_PRELOAD__[path];
    delete window.__TPT_PRELOAD__[path];
    try {
      const preloaded = await preloadPromise;
      if (preloaded !== null && preloaded !== undefined) {
        return preloaded;
      }
    } catch {
      // Fall through to standard fetch on preload failure.
    }
  }
  const headers = useProxy
    ? { ...options.headers }
    : { "X-Tenant-Slug": tenant, ...options.headers };

  const response = await fetch(url, {
    ...options,
    headers,
    cache: useProxy && !isPost ? "default" : "no-store",
    signal: options.signal
      ? AbortSignal.any([options.signal, AbortSignal.timeout(12000)])
      : AbortSignal.timeout(12000),
  });
  if (!response.ok) {
    const error = new Error(`News request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response.status === 204 ? null : response.json();
}

async function list(path, signal) {
  let data = await newsRequest(path, { signal });
  const rows = Array.isArray(data) ? data : data?.results || [];
  const visited = new Set();
  while (data?.next && !visited.has(data.next)) {
    visited.add(data.next);
    const next = new URL(data.next, API_BASE);
    if (next.origin !== new URL(API_BASE).origin || !next.pathname.startsWith("/api/news/")) break;
    data = await newsRequest(next.pathname.slice("/api/news/".length) + next.search, { signal });
    rows.push(...(Array.isArray(data) ? data : data?.results || []));
  }
  return rows;
}

export async function getCategories(signal) {
  const fetchedCategories = (await list("categories/", signal)).map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    serial: typeof category.serial === "number" ? category.serial : null,
    subcategories: [],
  }));
  const categories = fetchedCategories.length > 0 ? fetchedCategories : [...DEFAULT_TPT_CATEGORIES];
  categories.sort((a, b) => {
    const aHasSerial = typeof a.serial === "number";
    const bHasSerial = typeof b.serial === "number";
    if (aHasSerial && bHasSerial && a.serial !== b.serial) {
      return a.serial - b.serial;
    }
    if (aHasSerial !== bHasSerial) {
      return aHasSerial ? -1 : 1;
    }
    const aIdx = categoryOrder.indexOf(a.slug);
    const bIdx = categoryOrder.indexOf(b.slug);
    return (aIdx < 0 ? 99 : aIdx) - (bIdx < 0 ? 99 : bIdx);
  });
  return categories;
}

/**
 * Fast lightweight homepage payload (~15 KB vs ~800 KB full list).
 * Flattens Django's { latest, opinion, sections } response into deduplicated normalized articles.
 */
export async function getHomepageArticles(signal) {
  const data = await newsRequest("articles/?homepage=1", { signal });
  let rawRows = [];
  if (Array.isArray(data)) {
    rawRows = data;
  } else if (data && typeof data === "object") {
    const sectionRows = data.sections && typeof data.sections === "object"
      ? Object.values(data.sections).flatMap((v) => (Array.isArray(v) ? v : []))
      : [];
    rawRows = [
      ...(Array.isArray(data.latest) ? data.latest : []),
      ...(Array.isArray(data.opinion) ? data.opinion : []),
      ...sectionRows,
    ];
  }

  const seen = new Set();
  const normalized = [];
  for (const row of rawRows) {
    if (!row || (row.status && row.status !== "PUBLISHED")) continue;
    const key = row.slug || String(row.id || "");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    normalized.push(normalizeArticle(row, API_BASE));
  }
  return normalized.sort((a, b) => Date.parse(b.publishedISO) - Date.parse(a.publishedISO));
}

export async function getArticles(signal) {
  const rows = await list("articles/", signal);
  return rows
    .filter((article) => !article.status || article.status === "PUBLISHED")
    .map((article) => normalizeArticle(article, API_BASE))
    .sort((a, b) => Date.parse(b.publishedISO) - Date.parse(a.publishedISO));
}

function readArticleDetailCache(id) {
  const entry = articleDetailCache.get(id);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    articleDetailCache.delete(id);
    return null;
  }
  return entry.value;
}

function writeArticleDetailCache(id, value) {
  if (articleDetailCache.size >= ARTICLE_CACHE_MAX) {
    const oldestKey = articleDetailCache.keys().next().value;
    if (oldestKey !== undefined) articleDetailCache.delete(oldestKey);
  }
  articleDetailCache.set(id, { value, expiresAt: Date.now() + ARTICLE_CACHE_TTL_MS });
}

export async function getArticle(slug, signal, config) {
  const id = decodeSegment(slug);
  if (!id || id === "." || id === ".." || /[/\\]/.test(id)) {
    return { article: null, error: false, notFound: true };
  }

  const allowClientCache = typeof window !== "undefined" && !config;
  if (allowClientCache) {
    const cached = readArticleDetailCache(id);
    if (cached) return cached;
    if (articleInflight.has(id)) return articleInflight.get(id);
  }

  const run = (async () => {
    try {
      const article = await newsRequest(`articles/${encodeURIComponent(id)}/`, { signal }, config);
      if (article.status && article.status !== "PUBLISHED") {
        return { article: null, error: false, notFound: true };
      }
      const result = {
        article: normalizeArticle(article, config?.apiBase || API_BASE),
        error: false,
      };
      if (allowClientCache) writeArticleDetailCache(id, result);
      return result;
    } catch (error) {
      return { article: null, error: error.status !== 404, notFound: error.status === 404 };
    } finally {
      if (allowClientCache) articleInflight.delete(id);
    }
  })();

  if (allowClientCache) articleInflight.set(id, run);
  return run;
}

export function prefetchArticle(slug) {
  if (typeof window === "undefined" || !slug) return;
  const id = decodeSegment(slug);
  if (!id || readArticleDetailCache(id) || articleInflight.has(id)) return;
  getArticle(id).catch(() => {});
}

export const DEFAULT_EDITORIAL_BOARD = [
  {
    id: "default-1",
    serial: 1,
    role: "প্রধান সম্পাদক (Editor-in-Chief)",
    name: "সম্পাদনা পরিষদ",
    title: "THE PRESS TIME — দ্য প্রেস টাইম",
    extra: "Independent News • In-depth Analysis • Global Perspective",
    org: "ঢাকা, বাংলাদেশ",
    featured: true,
  },
  {
    id: "default-2",
    serial: 2,
    role: "নির্বাহী সম্পাদক (Managing Editor)",
    name: "নিউজ ডেস্ক",
    title: "সম্পাদনা ও সংবাদ পরিচালনা বিভাগ",
    extra: "",
    org: "THE PRESS TIME",
    featured: false,
  },
  {
    id: "default-3",
    serial: 3,
    role: "বার্তা ও ডিজিটাল বিভাগ",
    name: "AI Newsroom & Editorial Desk",
    title: "আন্তর্জাতিক ও অনুসন্ধানী সাংবাদিকতা",
    extra: "",
    org: "THE PRESS TIME",
    featured: false,
  },
];

export async function getEditorialBoard(signal) {
  const rows = await list("editorial-board/", signal);
  return rows.length ? rows : DEFAULT_EDITORIAL_BOARD;
}

export async function getCategoryArticles(slug, district = "", signal) {
  const query = new URLSearchParams({ category: slug, ...(district ? { district } : {}) });
  try {
    const rows = await list(`articles/?${query}`, signal);
    return {
      articles: rows
        .filter((a) => !a.status || a.status === "PUBLISHED")
        .map((article) => normalizeArticle(article, API_BASE)),
      error: false,
    };
  } catch {
    return { articles: [], error: true };
  }
}
