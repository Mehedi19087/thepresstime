export const API_BASE = (
  import.meta.env?.NEWS_API_BASE_URL || globalThis.process?.env?.NEWS_API_BASE_URL ||
  "https://newspaper.167.86.79.144.sslip.io"
).replace(/\/+$/, "");
export const TENANT_SLUG =
  import.meta.env?.NEWS_TENANT_SLUG ||
  globalThis.process?.env?.NEWS_TENANT_SLUG ||
  "thepresstime";
export const FEATURED_IMAGE_SIZE = { width: 1200, height: 650 };
