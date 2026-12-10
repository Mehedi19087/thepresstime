const dhakaTime = { timeZone: "Asia/Dhaka" };
const publicationDay = new Intl.DateTimeFormat("en-CA", {
  ...dhakaTime, year: "numeric", month: "2-digit", day: "2-digit",
});
const publicationLabel = new Intl.DateTimeFormat("bn-BD", { ...dhakaTime, dateStyle: "long" });
const publicationTime = new Intl.DateTimeFormat("bn-BD", {
  ...dhakaTime, hour: "numeric", minute: "2-digit", hour12: true,
});
const fullDateLabel = new Intl.DateTimeFormat("bn-BD", { ...dhakaTime, dateStyle: "full" });

export function publicationDate(value) {
  const date = new Date(value);
  return value && Number.isFinite(date.getTime()) ? publicationDay.format(date) : "";
}

export function newsDateLabels(now = new Date()) {
  return { dateLabel: fullDateLabel.format(now), bengaliDateLabel: formatBengaliCalendarDate(now) };
}

export function plainParagraphs(value = "") {
  return String(value)
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/(?:p|div|h[1-6]|li)>|<br\s*\/?\s*>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#(?:0*39|x27);/gi, "'")
    .split(/\n+/).map((p) => p.trim()).filter(Boolean);
}

const ALLOWED_ARTICLE_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "span",
  "ul",
  "ol",
  "li",
  "h2",
  "h3",
  "blockquote",
]);

const ALIGNABLE_TAGS = new Set(["p", "h2", "h3", "blockquote", "li"]);
const SAFE_COLOR_RE = /^(?:#[0-9a-f]{3,6}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\))$/i;
const SAFE_ALIGN_RE = /^(?:left|center|right|justify)$/i;

function extractSafeStyle(tag, rawAttrs = "") {
  const styleMatch = rawAttrs.match(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  if (!styleMatch) return "";
  const rawStyle = styleMatch[1] ?? styleMatch[2] ?? "";
  const safeParts = [];

  for (const decl of rawStyle.split(";")) {
    const colon = decl.indexOf(":");
    if (colon < 0) continue;
    const prop = decl.slice(0, colon).trim().toLowerCase();
    const val = decl.slice(colon + 1).trim();
    if (prop === "color" && SAFE_COLOR_RE.test(val)) {
      safeParts.push(`color:${val}`);
    } else if (prop === "text-align" && ALIGNABLE_TAGS.has(tag) && SAFE_ALIGN_RE.test(val)) {
      safeParts.push(`text-align:${val.toLowerCase()}`);
    }
  }
  return safeParts.length > 0 ? ` style="${safeParts.join(";")}"` : "";
}

export function safeArticleHtml(value = "") {
  const cleaned = String(value || "")
    .replace(/<(script|style|iframe|object|embed|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|noscript)\b[^>]*\/?>/gi, "")
    .trim();
  if (!cleaned) return "";

  const hasBlockTags = /<(?:p|div|h[1-6]|ul|ol|li|blockquote)\b/i.test(cleaned);
  let normalized = cleaned;
  if (!hasBlockTags) {
    normalized = cleaned
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => `<p>${line}</p>`)
      .join("");
  }

  return normalized.replace(/<\/?([a-z0-9]+)(\s[^>]*)?\/?>/gi, (match, rawTag, rawAttrs = "") => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_ARTICLE_TAGS.has(tag)) return "";
    if (tag === "br") return "<br />";
    const isClosing = match.startsWith("</");
    if (isClosing) return `</${tag}>`;
    const safeStyle = extractSafeStyle(tag, rawAttrs);
    return `<${tag}${safeStyle}>`;
  });
}

export function normalizeArticle(article, mediaBase) {
  const published = article.published_at || article.created_at;
  const date = new Date(published);
  const validDate = Boolean(published) && Number.isFinite(date.getTime());
  const content = plainParagraphs(article.content);
  const contentHtml = safeArticleHtml(article.content);
  const summary = plainParagraphs(article.ai_summary).join(" ");
  return {
    id: article.slug, apiId: article.id, title: article.title,
    category: article.category?.slug || "", categoryLabel: article.category?.name || "সংবাদ",
    image: safeUrl(article.featured_image_url, mediaBase),
    subtitle: article.excerpt || summary || content[0] || "",
    content, contentHtml, aiSummary: summary,
    audioUrl: safeUrl(article.audio_file_url), audioStatus: article.audio_status || "",
    audioDelayed: Boolean(article.audio_is_delayed),
    videoUrl: safeVideoUrl(article.video_url),
    photos: article.photos?.map((p) => typeof p === "string" ? safeUrl(p) : safeUrl(p.url)).filter(Boolean),
    publishedISO: published || "", publicationDate: validDate ? publicationDay.format(date) : "",
    publishedAt: validDate ? publicationLabel.format(date) : "",
    publishedTime: validDate ? publicationTime.format(date) : "",
    author: [article.author?.first_name, article.author?.last_name].filter(Boolean).join(" ") || "নিজস্ব প্রতিবেদক",
    districts: article.districts || [], isLive: Boolean(article.is_breaking),
    views: article.views ?? article.view_count ?? null,
    caption: article.caption || "", photoCredit: article.photo_credit || "",
  };
}

export function safeUrl(value, base) {
  if (typeof value !== "string" || !value.trim()) return "";
  try { const url = new URL(value, base); return ["https:", "http:"].includes(url.protocol) ? url.href : ""; }
  catch { return ""; }
}

export function safeVideoUrl(value) {
  const url = safeUrl(value);
  if (!url) return "";
  const parsed = new URL(url);
  if (parsed.hostname === "youtu.be") return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(parsed.pathname.slice(1))}`;
  if (["www.youtube.com", "youtube.com", "www.youtube-nocookie.com"].includes(parsed.hostname)) {
    const id = parsed.searchParams.get("v") || parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
    return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : "";
  }
  if (/\.(mp4|webm|ogv|ogg)$/i.test(parsed.pathname)) return url;
  return "";
}

export function isEmbeddedVideo(url) {
  return Boolean(url && new URL(url).hostname === "www.youtube-nocookie.com");
}

export function decodeSegment(value) {
  try { return decodeURIComponent(value); } catch { return value; }
}

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaDigits(value) {
  return String(value).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);
}

const BENGALI_MONTHS = [
  "বৈশাখ",
  "জ্যৈষ্ঠ",
  "আষাঢ়",
  "শ্রাবণ",
  "ভাদ্র",
  "আশ্বিন",
  "কার্তিক",
  "অগ্রহায়ণ",
  "পৌষ",
  "মাঘ",
  "ফাল্গুন",
  "চৈত্র",
];

function isGregorianLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Formats a Date into the revised Bangladesh Bengali calendar (বাংলা একাডেমি সংশোধিত).
 * Example: "১৩ অগ্রহায়ণ ১৪৩৩ বঙ্গাব্দ"
 */
export function formatBengaliCalendarDate(date = new Date()) {
  const parts = publicationDay.formatToParts(date);

  const gYear = Number(parts.find((p) => p.type === "year")?.value);
  const gMonth = Number(parts.find((p) => p.type === "month")?.value);
  const gDay = Number(parts.find((p) => p.type === "day")?.value);

  const isBeforePohelaBoishakh = gMonth < 4 || (gMonth === 4 && gDay < 14);
  const bYear = isBeforePohelaBoishakh ? gYear - 594 : gYear - 593;

  const startYear = isBeforePohelaBoishakh ? gYear - 1 : gYear;
  const startDateUtc = Date.UTC(startYear, 3, 14);
  const currentDateUtc = Date.UTC(gYear, gMonth - 1, gDay);
  let dayOffset = Math.floor((currentDateUtc - startDateUtc) / 86400000);

  const leapFalgun = isGregorianLeapYear(startYear + 1) ? 30 : 29;
  const monthLengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, leapFalgun, 30];

  let bMonthIndex = 0;
  while (bMonthIndex < 11 && dayOffset >= monthLengths[bMonthIndex]) {
    dayOffset -= monthLengths[bMonthIndex];
    bMonthIndex += 1;
  }

  const bDay = dayOffset + 1;
  return `${toBanglaDigits(bDay)} ${BENGALI_MONTHS[bMonthIndex]} ${toBanglaDigits(bYear)} বঙ্গাব্দ`;
}
