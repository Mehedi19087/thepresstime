const specialPages = {
  latest: "/archive",
  newstoday: "/newstoday",
  photostory: "/photostory",
  tube: "/tube",
  videos: "/tube",
  archive: "/archive-calendar",
  contact: "/contact",
};

export const DEFAULT_TPT_CATEGORIES = [
  { id: 1, name: "বাংলাদেশ", enName: "Bangladesh", slug: "bangladesh", subcategories: [] },
  { id: 2, name: "আন্তর্জাতিক", enName: "International", slug: "international", subcategories: [] },
  { id: 3, name: "রাজনীতি", enName: "Politics", slug: "politics", subcategories: [] },
  { id: 4, name: "মানবাধিকার", enName: "Human Rights", slug: "human-rights", subcategories: [] },
  { id: 5, name: "জলবায়ু ও পরিবেশ", enName: "Climate & Environment", slug: "climate-environment", subcategories: [] },
  { id: 6, name: "অর্থনীতি", enName: "Economy & Business", slug: "economy", subcategories: [] },
  { id: 7, name: "অপরাধ", enName: "Crime & Justice", slug: "crime", subcategories: [] },
  { id: 8, name: "প্রযুক্তি", enName: "Tech & AI", slug: "tech", subcategories: [] },
  { id: 9, name: "শিক্ষা", enName: "Education", slug: "education", subcategories: [] },
  { id: 10, name: "স্বাস্থ্য", enName: "Health", slug: "health", subcategories: [] },
  { id: 11, name: "খেলাধুলা", enName: "Sports", slug: "sports", subcategories: [] },
  { id: 12, name: "মতামত", enName: "Opinion", slug: "opinion", subcategories: [] },
];

// Client-specified homepage section priority order
export const categoryOrder = [
  "bangladesh",
  "national",
  "international",
  "world",
  "politics",
  "human-rights",
  "climate-environment",
  "climate",
  "environment",
  "economy",
  "business",
  "investigative",
  "special-report",
  "opinion",
  "editorial",
  "crime",
  "tech",
  "education",
  "health",
  "sports",
  "sport",
  "newstoday",
  "latest",
  "photostory",
  "tube",
  "archive",
];

export function categoryHref(slug) {
  return specialPages[slug] || `/category/${encodeURIComponent(slug)}`;
}

export function navigationItems(categories) {
  const source = categories && categories.length > 0 ? categories : DEFAULT_TPT_CATEGORIES;
  return source.map((category) => ({
    label: category.name,
    href: categoryHref(category.slug),
    slug: category.slug,
  }));
}

export function isHomeCategory(slug) {
  return ![...Object.keys(specialPages)].includes(slug);
}
