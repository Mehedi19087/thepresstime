import { publicationDate } from "./news-format.js";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBnDigits(value) {
  return String(value ?? "").replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

/**
 * Formats an ISO date ("YYYY-MM-DD") into compact Bangla numeric form ("১২-১২-২০২৬").
 */
export function formatCompactBanglaDate(isoDay) {
  if (!isoDay || isoDay === "latest") return "সর্বশেষ সংখ্যা";
  const match = String(isoDay).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return toBnDigits(isoDay);
  const [, year, month, day] = match;
  return `${toBnDigits(day)}-${toBnDigits(month)}-${toBnDigits(year)}`;
}

/**
 * Formats an ISO date ("YYYY-MM-DD") into full Bangla date string.
 */
export function formatFullBanglaDate(isoDay) {
  if (!isoDay || isoDay === "latest") return "সর্বশেষ সংস্করণ";
  const parsed = new Date(`${isoDay}T06:00:00Z`);
  if (!Number.isFinite(parsed.getTime())) return isoDay;
  return new Intl.DateTimeFormat("bn-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "full",
  }).format(parsed);
}

/**
 * Extracts a plain-text excerpt from an article for broadsheet columns.
 */
export function storyExcerpt(story, maxChars = 260) {
  const contentText = Array.isArray(story?.content) ? story.content.join(" ") : "";
  const text = (contentText.length > (story?.excerpt || story?.subtitle || "").length
    ? contentText
    : story?.excerpt || story?.subtitle || contentText
  ).trim();
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars).trim()}…`;
}

/**
 * Returns clean newspaper body paragraphs from full content or excerpt so broadsheet columns stay dense.
 */
export function storyParagraphs(story, maxParagraphs = 5, maxChars = 1100) {
  const fromContent = Array.isArray(story?.content)
    ? story.content.map((p) => String(p || "").trim()).filter(Boolean)
    : [];
  const raw =
    fromContent.length > 0
      ? fromContent
      : [story?.excerpt || story?.subtitle || ""].filter(Boolean);

  if (raw.length === 0) return [];

  // If we only have one long excerpt string, split into 2-3 newspaper-sized chunks on sentence boundaries.
  let paragraphs = raw;
  if (raw.length === 1 && raw[0].length > 180) {
    const sentences = raw[0]
      .split(/(?<=[।!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (sentences.length >= 2) {
      const grouped = [];
      let buf = "";
      for (const sentence of sentences) {
        if (buf && (buf.length + sentence.length) > 170) {
          grouped.push(buf);
          buf = sentence;
        } else {
          buf = buf ? `${buf} ${sentence}` : sentence;
        }
      }
      if (buf) grouped.push(buf);
      paragraphs = grouped;
    }
  }

  const out = [];
  let total = 0;
  for (const para of paragraphs) {
    if (out.length >= maxParagraphs || total >= maxChars) break;
    const remaining = maxChars - total;
    const clipped = para.length > remaining ? `${para.slice(0, remaining).trim()}…` : para;
    out.push(clipped);
    total += clipped.length;
  }
  return out;
}

/**
 * Collects unique publication dates sorted newest first with article counts.
 */
export function getEditionDays(articles = [], limit = 30) {
  const counts = new Map();
  for (const article of articles) {
    const day = article.publicationDate || publicationDate(article.publishedISO);
    if (day) counts.set(day, (counts.get(day) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, limit);
}

/**
 * Splits articles into multi-page broadsheet editions:
 * Page 1 (Front): up to 9 stories (Lead + Top Rail + 4 Lower Fold)
 * Page 2+ (Inside): 6 stories per page (Feature + 5 Grid)
 */
export function buildEditionPages(stories = []) {
  if (!Array.isArray(stories) || stories.length === 0) return [];
  const pages = [];

  const frontCount = Math.min(stories.length, 9);
  pages.push({
    number: 1,
    title: "প্রথম পাতা",
    subtitle: "প্রধান ও শীর্ষ সংবাদ",
    kind: "front",
    stories: stories.slice(0, frontCount),
  });

  let cursor = frontCount;
  let pageNum = 2;
  while (cursor < stories.length) {
    const chunk = stories.slice(cursor, cursor + 6);
    const uniqueCats = [...new Set(chunk.map((s) => s.categoryLabel).filter(Boolean))];
    pages.push({
      number: pageNum,
      title: `পৃষ্ঠা ${toBnDigits(pageNum)}`,
      subtitle: uniqueCats.slice(0, 3).join(" • ") || "জাতীয় ও আন্তর্জাতিক",
      kind: "inside",
      stories: chunk,
    });
    cursor += 6;
    pageNum += 1;
  }

  return pages;
}
