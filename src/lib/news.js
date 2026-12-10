import { normalizeArticle, decodeSegment } from "./news-format.js";
import { categoryOrder, DEFAULT_TPT_CATEGORIES } from "./navigation.js";
import { API_BASE, TENANT_SLUG } from "./news-config.js";

export async function newsRequest(path, options = {}, { apiBase = API_BASE, tenant = TENANT_SLUG } = {}) {
  const response = await fetch(`${apiBase}/api/news/${path}`, {
    ...options,
    headers: { "X-Tenant-Slug": tenant, ...options.headers },
    cache: "no-store",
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
      return aHasSerial ? a.serial - b.serial : 0;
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

export async function getArticles(signal) {
  const rows = await list("articles/", signal);
  return rows
    .filter((article) => !article.status || article.status === "PUBLISHED")
    .map((article) => normalizeArticle(article, API_BASE))
    .sort((a, b) => Date.parse(b.publishedISO) - Date.parse(a.publishedISO));
}

export async function getArticle(slug, signal, config) {
  const id = decodeSegment(slug);
  if (!id || id === "." || id === ".." || /[/\\]/.test(id)) {
    return { article: null, error: false, notFound: true };
  }
  try {
    const article = await newsRequest(`articles/${encodeURIComponent(id)}/`, { signal }, config);
    if (article.status && article.status !== "PUBLISHED") {
      return { article: null, error: false, notFound: true };
    }
    return {
      article: normalizeArticle(article, config?.apiBase || API_BASE),
      error: false,
    };
  } catch (error) {
    return { article: null, error: error.status !== 404, notFound: error.status === 404 };
  }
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
