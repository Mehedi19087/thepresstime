import { plainParagraphs } from "./news-format.js";

const siteName = "THE PRESS TIME";
const siteOrigin = "https://thepresstime.com";

export function getArticleMetadata(article, id) {
  return {
    title: `${article.title} | ${siteName}`,
    description:
      plainParagraphs(article.subtitle).join(" ").slice(0, 200) ||
      "THE PRESS TIME (দ্য প্রেস টাইম — সময়ের সংবাদ) — Independent News, In-depth Analysis & Global Perspective.",
    articleUrl: `${siteOrigin}/news/${encodeURIComponent(article.id || id)}`,
    imageUrl: article.image || `${siteOrigin}/images/the-press-time-logo.png`,
    imageAlt: article.image ? article.title : siteName,
    publishedISO: article.publishedISO || "",
    author: article.author || siteName,
    categoryLabel: article.categoryLabel || "",
  };
}

export function articleMetaTags({ title, description, articleUrl, imageUrl, imageAlt }) {
  const openGraph = {
    title,
    description,
    url: articleUrl,
    site_name: siteName,
    type: "article",
    image: imageUrl,
    "image:alt": imageAlt,
  };
  const twitter = {
    card: "summary_large_image",
    title,
    description,
    image: imageUrl,
    "image:alt": imageAlt,
  };

  return [
    ...Object.entries(openGraph).map(([key, content]) => ({ property: `og:${key}`, content })),
    ...Object.entries(twitter).map(([key, content]) => ({ name: `twitter:${key}`, content })),
  ];
}

export function articleJsonLd({ title, description, articleUrl, imageUrl, publishedISO, author, categoryLabel }) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: title,
    description,
    image: imageUrl ? [imageUrl] : [],
    datePublished: publishedISO || undefined,
    dateModified: publishedISO || undefined,
    articleSection: categoryLabel || undefined,
    author: [{ "@type": "Person", name: author || siteName }],
    publisher: {
      "@type": "Organization",
      name: siteName,
      logo: {
        "@type": "ImageObject",
        url: `${siteOrigin}/images/the-press-time-logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
  };
}
