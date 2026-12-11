import { useMemo, useState } from "react";
import PageMetadata from "@/components/common/PageMetadata";
import Link from "@/components/common/Link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import NewsImage from "@/components/news/NewsImage";
import NewsState from "@/components/news/NewsState";
import { useNews } from "@/components/news/NewsProvider";
import { publicationDate } from "@/lib/news-format";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Newspaper,
  Printer,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const toBn = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

function formatEditionDate(isoDay) {
  if (!isoDay || isoDay === "latest") return "সর্বশেষ সংস্করণ";
  const parsed = new Date(`${isoDay}T06:00:00Z`);
  if (!Number.isFinite(parsed.getTime())) return isoDay;
  return new Intl.DateTimeFormat("bn-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "full",
  }).format(parsed);
}

function storyExcerpt(story, maxChars = 220) {
  const text =
    story?.subtitle ||
    (Array.isArray(story?.content) ? story.content.join(" ") : "") ||
    "";
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars).trim()}…`;
}

function buildEditionPages(stories) {
  if (!stories.length) return [];
  const pages = [];

  // Page 1: Front Page (up to 9 stories: 1 Lead + 4 Right Rail + 4 Lower Fold)
  const frontCount = Math.min(stories.length, 9);
  pages.push({
    number: 1,
    title: "প্রথম পাতা",
    subtitle: "প্রধান ও শীর্ষ সংবাদ",
    kind: "front",
    stories: stories.slice(0, frontCount),
  });

  // Inside Pages: 6 stories per broadsheet page
  let cursor = frontCount;
  let pageNum = 2;
  while (cursor < stories.length) {
    const chunk = stories.slice(cursor, cursor + 6);
    const uniqueCats = [...new Set(chunk.map((s) => s.categoryLabel).filter(Boolean))];
    pages.push({
      number: pageNum,
      title: `পৃষ্ঠা ${toBn(pageNum)}`,
      subtitle: uniqueCats.slice(0, 3).join(" • ") || "জাতীয় ও আন্তর্জাতিক",
      kind: "inside",
      stories: chunk,
    });
    cursor += 6;
    pageNum += 1;
  }

  return pages;
}

function FrontPageSheet({ page, editionLabel, bengaliDateLabel, totalPages }) {
  const lead = page.stories.find((s) => s.image) || page.stories[0];
  const rest = page.stories.filter((s) => s.id !== lead?.id);
  const railStories = rest.slice(0, 4);
  const foldStories = rest.slice(4, 8);
  const leadParagraphs =
    Array.isArray(lead?.content) && lead.content.length > 0
      ? lead.content.slice(0, 2)
      : lead?.subtitle
      ? [lead.subtitle]
      : [];

  return (
    <article className="tpt-epaper-sheet">
      {/* Classic Broadsheet Masthead */}
      <header className="tpt-epaper-masthead">
        <div className="tpt-epaper-meta-row">
          <span>ঢাকা, বাংলাদেশ • ডিজিটাল প্রিন্ট সংস্করণ</span>
          <span>সময়ের সংবাদ • Independent News</span>
          <span>
            {editionLabel}
            {bengaliDateLabel ? ` • ${bengaliDateLabel}` : ""}
          </span>
        </div>

        <div className="tpt-epaper-brand-row">
          <img
            src="/images/the-press-time-logo.png"
            alt="THE PRESS TIME — দ্য প্রেস টাইম"
            className="tpt-epaper-logo"
          />
          <p className="tpt-epaper-tagline">
            দ্য প্রেস টাইম • Independent News • In-depth Analysis • Global Perspective
          </p>
        </div>

        <div className="tpt-epaper-edition-bar">
          <span>পৃষ্ঠা {toBn(page.number)} / {toBn(totalPages)} — {page.title}</span>
          <span>ই-পেপার সংস্করণ (স্বয়ংক্রিয়)</span>
          <span>thepresstime.com</span>
        </div>
      </header>

      {/* Upper Broadsheet: 2-Col Main Lead + 1-Col Top Stories Rail */}
      <div className="tpt-epaper-front-grid">
        {lead && (
          <div className="tpt-epaper-lead">
            <Link href={`/news/${lead.id}`} className="tpt-epaper-story-link">
              {lead.categoryLabel && (
                <span className="tpt-epaper-kicker">{lead.categoryLabel}</span>
              )}
              <h2 className="tpt-epaper-lead-title">{lead.title}</h2>
              <div className="tpt-epaper-byline">
                <span>{lead.author}</span>
                <span>•</span>
                <time>{lead.publishedAt}</time>
              </div>
              {lead.image && (
                <figure className="tpt-epaper-lead-photo">
                  <NewsImage
                    src={lead.image}
                    maxWidth={960}
                    alt={lead.title}
                    loading="eager"
                    fetchPriority="high"
                  />
                  {lead.caption && <figcaption>{lead.caption}</figcaption>}
                </figure>
              )}
              {leadParagraphs.length > 0 && (
                <div className="tpt-epaper-lead-body">
                  {leadParagraphs.map((p, idx) => (
                    <p key={idx} className={idx === 0 ? "tpt-epaper-dropcap" : ""}>
                      {p.length > 340 ? `${p.slice(0, 340).trim()}…` : p}
                    </p>
                  ))}
                </div>
              )}
              <span className="tpt-epaper-readmore">
                বিস্তারিত পড়ুন <ExternalLink size={12} />
              </span>
            </Link>
          </div>
        )}

        {railStories.length > 0 && (
          <aside className="tpt-epaper-rail" aria-label="শীর্ষ সংবাদ">
            <div className="tpt-epaper-rail-head">শীর্ষ সংবাদ</div>
            <div className="tpt-epaper-rail-list">
              {railStories.map((story) => (
                <Link
                  key={story.id}
                  href={`/news/${story.id}`}
                  className="tpt-epaper-rail-item"
                >
                  {story.categoryLabel && (
                    <span className="tpt-epaper-kicker">{story.categoryLabel}</span>
                  )}
                  <h3>{story.title}</h3>
                  <p>{storyExcerpt(story, 125)}</p>
                  <time>{story.publishedAt}</time>
                </Link>
              ))}
            </div>
          </aside>
        )}
      </div>

      {/* Lower Broadsheet Fold */}
      {foldStories.length > 0 && (
        <section className="tpt-epaper-fold" aria-label="আরও প্রথম পাতার সংবাদ">
          <div className="tpt-epaper-fold-grid">
            {foldStories.map((story) => (
              <Link
                key={story.id}
                href={`/news/${story.id}`}
                className="tpt-epaper-fold-card"
              >
                {story.image && (
                  <div className="tpt-epaper-thumb">
                    <NewsImage src={story.image} maxWidth={420} alt={story.title} />
                  </div>
                )}
                {story.categoryLabel && (
                  <span className="tpt-epaper-kicker">{story.categoryLabel}</span>
                )}
                <h3>{story.title}</h3>
                <p>{storyExcerpt(story, 120)}</p>
                <time>{story.publishedAt}</time>
              </Link>
            ))}
          </div>
        </section>
      )}

      <footer className="tpt-epaper-sheet-footer">
        <span>© ২০২৬ THE PRESS TIME (দ্য প্রেস টাইম)</span>
        <span>পৃষ্ঠা {toBn(page.number)} — {page.title}</span>
      </footer>
    </article>
  );
}

function InsidePageSheet({ page, editionLabel, totalPages }) {
  const feature = page.stories[0];
  const others = page.stories.slice(1);

  return (
    <article className="tpt-epaper-sheet">
      <header className="tpt-epaper-running-head">
        <div className="tpt-epaper-running-left">
          <span className="tpt-epaper-page-pill">পৃষ্ঠা {toBn(page.number)}</span>
          <strong>{page.subtitle}</strong>
        </div>
        <div className="tpt-epaper-running-right">
          <span>THE PRESS TIME • {editionLabel}</span>
          <span>({toBn(page.number)}/{toBn(totalPages)})</span>
        </div>
      </header>

      {feature && (
        <div className="tpt-epaper-inside-feature">
          <Link href={`/news/${feature.id}`} className="tpt-epaper-inside-feature-grid">
            {feature.image && (
              <div className="tpt-epaper-inside-photo">
                <NewsImage src={feature.image} maxWidth={680} alt={feature.title} />
              </div>
            )}
            <div>
              {feature.categoryLabel && (
                <span className="tpt-epaper-kicker">{feature.categoryLabel}</span>
              )}
              <h2>{feature.title}</h2>
              <div className="tpt-epaper-byline">
                <span>{feature.author}</span>
                <span>•</span>
                <time>{feature.publishedAt}</time>
              </div>
              <p>{storyExcerpt(feature, 280)}</p>
              <span className="tpt-epaper-readmore">
                সম্পূর্ণ প্রতিবেদন পড়ুন <ExternalLink size={12} />
              </span>
            </div>
          </Link>
        </div>
      )}

      {others.length > 0 && (
        <div className="tpt-epaper-inside-grid">
          {others.map((story) => (
            <Link
              key={story.id}
              href={`/news/${story.id}`}
              className="tpt-epaper-fold-card"
            >
              {story.image && (
                <div className="tpt-epaper-thumb">
                  <NewsImage src={story.image} maxWidth={420} alt={story.title} />
                </div>
              )}
              {story.categoryLabel && (
                <span className="tpt-epaper-kicker">{story.categoryLabel}</span>
              )}
              <h3>{story.title}</h3>
              <p>{storyExcerpt(story, 150)}</p>
              <time>{story.publishedAt}</time>
            </Link>
          ))}
        </div>
      )}

      <footer className="tpt-epaper-sheet-footer">
        <span>© ২০২৬ THE PRESS TIME (দ্য প্রেস টাইম)</span>
        <span>পৃষ্ঠা {toBn(page.number)} — {page.subtitle}</span>
      </footer>
    </article>
  );
}

export default function PrintEdition() {
  const { articles, articlesLoading, error, dateLabel, bengaliDateLabel } = useNews();
  const [selectedDay, setSelectedDay] = useState("latest");
  const [activePage, setActivePage] = useState(1);
  const [viewAll, setViewAll] = useState(false);
  const [zoom, setZoom] = useState(100);

  const availableDays = useMemo(() => {
    const counts = new Map();
    for (const a of articles) {
      const day = publicationDate(a.publishedISO);
      if (day) counts.set(day, (counts.get(day) || 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 30);
  }, [articles]);

  const editionStories = useMemo(() => {
    if (selectedDay === "latest") return articles.slice(0, 21);
    return articles.filter((a) => publicationDate(a.publishedISO) === selectedDay);
  }, [articles, selectedDay]);

  const pages = useMemo(() => buildEditionPages(editionStories), [editionStories]);
  const safePageNumber = Math.min(Math.max(1, activePage), Math.max(1, pages.length));
  const visiblePages = viewAll
    ? pages
    : pages.filter((p) => p.number === safePageNumber);

  const editionLabel =
    selectedDay === "latest"
      ? dateLabel || "সর্বশেষ সংস্করণ"
      : formatEditionDate(selectedDay);

  function handleDayChange(day) {
    setSelectedDay(day);
    setActivePage(1);
  }

  return (
    <>
      <PageMetadata
        title="ই-পেপার (E-Paper) | THE PRESS TIME"
        description="THE PRESS TIME-এর স্বয়ংক্রিয় ডিজিটাল ই-পেপার ও ব্রডশিট সংস্করণ।"
      />
      <Header />
      <main className="site-width tpt-epaper-workspace">
        {/* Interactive E-Paper Toolbar (Hidden on Print) */}
        <div className="tpt-epaper-toolbar tpt-print-hide">
          <div className="tpt-epaper-toolbar-left">
            <div className="tpt-epaper-title-badge">
              <Newspaper size={18} className="text-[#C92332] shrink-0" />
              <div>
                <h1>ই-পেপার (E-Paper)</h1>
                <span>প্রকাশিত সংবাদ থেকে স্বয়ংক্রিয় দৈনিক ব্রডশিট সংস্করণ</span>
              </div>
            </div>
          </div>

          <div className="tpt-epaper-toolbar-controls">
            <label className="tpt-epaper-select-wrap" aria-label="সংখ্যা নির্বাচন">
              <Calendar size={15} className="text-[#142C49] shrink-0" />
              <select
                value={selectedDay}
                onChange={(e) => handleDayChange(e.target.value)}
              >
                <option value="latest">
                  সর্বশেষ সংখ্যা ({toBn(Math.min(articles.length, 21))}টি সংবাদ)
                </option>
                {availableDays.map(([day, count]) => (
                  <option key={day} value={day}>
                    {formatEditionDate(day)} ({toBn(count)}টি)
                  </option>
                ))}
              </select>
            </label>

            <div className="tpt-epaper-zoom" role="group" aria-label="জুম নিয়ন্ত্রণ">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(85, z - 10))}
                disabled={zoom <= 85}
                title="ছোট করুন"
                aria-label="ছোট করুন"
              >
                <ZoomOut size={15} />
              </button>
              <span>{toBn(zoom)}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(115, z + 10))}
                disabled={zoom >= 115}
                title="বড় করুন"
                aria-label="বড় করুন"
              >
                <ZoomIn size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setViewAll((v) => !v)}
              className={`tpt-epaper-btn ${viewAll ? "is-active" : ""}`}
              title="সব পাতা একসাথে দেখুন"
            >
              <Layers size={15} />
              <span>{viewAll ? "এক পাতা" : "সব পাতা"}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="tpt-epaper-btn is-primary"
            >
              <Printer size={15} />
              <span>প্রিন্ট / PDF</span>
            </button>
          </div>
        </div>

        {/* Page Tabs Bar */}
        {pages.length > 1 && (
          <nav className="tpt-epaper-tabs tpt-print-hide" aria-label="ই-পেপার পৃষ্ঠা">
            <button
              type="button"
              className="tpt-epaper-nav-arrow"
              disabled={viewAll || safePageNumber <= 1}
              onClick={() => {
                setViewAll(false);
                setActivePage((p) => Math.max(1, p - 1));
              }}
              aria-label="আগের পাতা"
            >
              <ChevronLeft size={16} />
            </button>

            <div className="tpt-epaper-tab-list">
              {pages.map((p) => (
                <button
                  key={p.number}
                  type="button"
                  onClick={() => {
                    setViewAll(false);
                    setActivePage(p.number);
                  }}
                  className={`tpt-epaper-tab ${
                    !viewAll && safePageNumber === p.number ? "is-active" : ""
                  }`}
                >
                  <strong>{p.title}</strong>
                  <span>{p.subtitle}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="tpt-epaper-nav-arrow"
              disabled={viewAll || safePageNumber >= pages.length}
              onClick={() => {
                setViewAll(false);
                setActivePage((p) => Math.min(pages.length, p + 1));
              }}
              aria-label="পরের পাতা"
            >
              <ChevronRight size={16} />
            </button>
          </nav>
        )}

        {/* Loading / Error / Empty States */}
        {error && <NewsState error />}
        {articlesLoading && <NewsState loading />}
        {!articlesLoading && !error && pages.length === 0 && (
          <NewsState
            title="ই-পেপারের জন্য এখনো কোনো প্রকাশিত সংবাদ নেই"
            description="নিউজরুম থেকে সংবাদ প্রকাশিত হলে স্বয়ংক্রিয়ভাবে এখানে দৈনিক ই-পেপার তৈরি হয়ে যাবে।"
          />
        )}

        {/* Broadsheet Newspaper Pages */}
        {pages.length > 0 && (
          <div
            className="tpt-epaper-stage"
            style={{ "--epaper-scale": `${zoom / 100}` }}
          >
            {visiblePages.map((page) =>
              page.kind === "front" ? (
                <FrontPageSheet
                  key={page.number}
                  page={page}
                  editionLabel={editionLabel}
                  bengaliDateLabel={selectedDay === "latest" ? bengaliDateLabel : ""}
                  totalPages={pages.length}
                />
              ) : (
                <InsidePageSheet
                  key={page.number}
                  page={page}
                  editionLabel={editionLabel}
                  totalPages={pages.length}
                />
              )
            )}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
