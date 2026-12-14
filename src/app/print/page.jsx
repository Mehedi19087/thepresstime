import { useEffect, useMemo, useRef, useState } from "react";
import PageMetadata from "@/components/common/PageMetadata";
import Link from "@/components/common/Link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import NewsImage from "@/components/news/NewsImage";
import NewsState from "@/components/news/NewsState";
import { useNews } from "@/components/news/NewsProvider";
import { publicationDate } from "@/lib/news-format";
import {
  buildEditionPages,
  formatCompactBanglaDate,
  formatFullBanglaDate,
  getEditionDays,
  storyExcerpt,
  toBnDigits,
} from "@/lib/epaper";
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  LayoutGrid,
  MonitorSmartphone,
  Newspaper,
  Printer,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

const BROADSHEET_WIDTH = 1040;

function StoryContainer({ preview, href, className, children }) {
  if (preview) {
    return <div className={className}>{children}</div>;
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function FrontPageSheet({
  page,
  editionLabel,
  bengaliDateLabel,
  totalPages,
  preview = false,
}) {
  const lead = page.stories.find((s) => s.image) || page.stories[0];
  const rest = page.stories.filter((s) => s.id !== lead?.id);
  const railStories = rest.slice(0, 4);
  const foldStories = rest.slice(4, 8);
  const earLeft = railStories[0] || foldStories[0] || lead;
  const earRight = railStories[1] || foldStories[1] || rest[0];
  const leadParagraphs =
    Array.isArray(lead?.content) && lead.content.length > 0
      ? lead.content.slice(0, 3)
      : lead?.subtitle
      ? [lead.subtitle]
      : [];
  const leadSummaryPoints = lead?.aiSummary
    ? lead.aiSummary
        .split(/(?<=[।!?])\s+|\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];

  return (
    <article className="tpt-epaper-sheet">
      {/* Classic Broadsheet Masthead with Left/Right Ear Boxes */}
      <header className="tpt-epaper-masthead">
        <div className="tpt-epaper-masthead-grid">
          <div className="tpt-epaper-ear-box">
            {earLeft && (
              <StoryContainer
                preview={preview}
                href={`/news/${earLeft.id}`}
                className="tpt-epaper-ear-link"
              >
                {earLeft.image && (
                  <NewsImage
                    src={earLeft.image}
                    maxWidth={preview ? 160 : 220}
                    alt={preview ? "" : earLeft.title}
                    loading="lazy"
                  />
                )}
                <div>
                  <span>{earLeft.categoryLabel || "শীর্ষ"}</span>
                  <strong>{earLeft.title}</strong>
                </div>
              </StoryContainer>
            )}
          </div>

          <div className="tpt-epaper-brand-row">
            <img
              src="/images/the-press-time-logo.png"
              alt={preview ? "" : "THE PRESS TIME — দ্য প্রেস টাইম"}
              className="tpt-epaper-logo"
            />
            <p className="tpt-epaper-tagline">
              দ্য প্রেস টাইম • সময়ের সংবাদ • Independent News &amp; Global Perspective
            </p>
            <div className="tpt-epaper-date-strip">
              <span>ঢাকা, বাংলাদেশ</span>
              <span>•</span>
              <span>
                {editionLabel}
                {bengaliDateLabel ? ` • ${bengaliDateLabel}` : ""}
              </span>
              <span>•</span>
              <span>মূল্য: ডিজিটাল সংস্করণ</span>
            </div>
          </div>

          <div className="tpt-epaper-ear-box is-right">
            {earRight && (
              <StoryContainer
                preview={preview}
                href={`/news/${earRight.id}`}
                className="tpt-epaper-ear-link"
              >
                <div>
                  <span>{earRight.categoryLabel || "বিশেষ"}</span>
                  <strong>{earRight.title}</strong>
                </div>
                {earRight.image && (
                  <NewsImage
                    src={earRight.image}
                    maxWidth={preview ? 160 : 220}
                    alt={preview ? "" : earRight.title}
                    loading="lazy"
                  />
                )}
              </StoryContainer>
            )}
          </div>
        </div>

        <div className="tpt-epaper-edition-bar">
          <span>
            পৃষ্ঠা {toBnDigits(page.number)} / {toBnDigits(totalPages)} — {page.title}
          </span>
          <span>স্বয়ংক্রিয় ব্রডশিট সংস্করণ</span>
          <span>thepresstime.com</span>
        </div>
      </header>

      {/* Upper Broadsheet: Dense 3:2 Lead Column + Top Stories Rail */}
      <div className="tpt-epaper-front-grid">
        {lead && (
          <div className="tpt-epaper-lead">
            <StoryContainer
              preview={preview}
              href={`/news/${lead.id}`}
              className="tpt-epaper-story-link"
            >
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
                    maxWidth={preview ? 320 : 960}
                    alt={preview ? "" : lead.title}
                    loading={preview ? "lazy" : "eager"}
                    fetchPriority={preview ? "auto" : "high"}
                  />
                  {lead.caption && <figcaption>{lead.caption}</figcaption>}
                </figure>
              )}
              {leadSummaryPoints.length > 0 && (
                <div className="tpt-epaper-summary-box">
                  <strong>এক নজরে প্রধান তথ্য</strong>
                  <ul>
                    {leadSummaryPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}
              {leadParagraphs.length > 0 && (
                <div className="tpt-epaper-lead-body">
                  {leadParagraphs.map((p, idx) => (
                    <p key={idx} className={idx === 0 ? "tpt-epaper-dropcap" : ""}>
                      {p.length > 360 ? `${p.slice(0, 360).trim()}…` : p}
                    </p>
                  ))}
                </div>
              )}
              {!preview && (
                <span className="tpt-epaper-readmore">
                  বিস্তারিত পড়ুন <ExternalLink size={12} />
                </span>
              )}
            </StoryContainer>
          </div>
        )}

        {railStories.length > 0 && (
          <aside className="tpt-epaper-rail" aria-label="শীর্ষ সংবাদ">
            <div className="tpt-epaper-rail-head">শীর্ষ সংবাদ</div>
            <div className="tpt-epaper-rail-list">
              {railStories.map((story, idx) => (
                <StoryContainer
                  key={story.id}
                  preview={preview}
                  href={`/news/${story.id}`}
                  className="tpt-epaper-rail-item"
                >
                  {idx === 0 && story.image && (
                    <div className="tpt-epaper-thumb">
                      <NewsImage
                        src={story.image}
                        maxWidth={preview ? 200 : 420}
                        alt={preview ? "" : story.title}
                        loading="lazy"
                      />
                    </div>
                  )}
                  {story.categoryLabel && (
                    <span className="tpt-epaper-kicker">{story.categoryLabel}</span>
                  )}
                  <h3>{story.title}</h3>
                  <p>{storyExcerpt(story, 125)}</p>
                  <time>{story.publishedAt}</time>
                </StoryContainer>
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
              <StoryContainer
                key={story.id}
                preview={preview}
                href={`/news/${story.id}`}
                className="tpt-epaper-fold-card"
              >
                {story.image && (
                  <div className="tpt-epaper-thumb">
                    <NewsImage
                      src={story.image}
                      maxWidth={preview ? 180 : 420}
                      alt={preview ? "" : story.title}
                      loading="lazy"
                    />
                  </div>
                )}
                {story.categoryLabel && (
                  <span className="tpt-epaper-kicker">{story.categoryLabel}</span>
                )}
                <h3>{story.title}</h3>
                <p>{storyExcerpt(story, 120)}</p>
                <time>{story.publishedAt}</time>
              </StoryContainer>
            ))}
          </div>
        </section>
      )}

      <footer className="tpt-epaper-sheet-footer">
        <span>© ২০২৬ THE PRESS TIME (দ্য প্রেস টাইম)</span>
        <span>
          পৃষ্ঠা {toBnDigits(page.number)} — {page.title}
        </span>
      </footer>
    </article>
  );
}

function InsidePageSheet({ page, editionLabel, totalPages, preview = false }) {
  const feature = page.stories[0];
  const others = page.stories.slice(1);

  return (
    <article className="tpt-epaper-sheet">
      <header className="tpt-epaper-running-head">
        <div className="tpt-epaper-running-left">
          <span className="tpt-epaper-page-pill">
            পৃষ্ঠা {toBnDigits(page.number)}
          </span>
          <strong>{page.subtitle}</strong>
        </div>
        <div className="tpt-epaper-running-right">
          <span>THE PRESS TIME • {editionLabel}</span>
          <span>
            ({toBnDigits(page.number)}/{toBnDigits(totalPages)})
          </span>
        </div>
      </header>

      {feature && (
        <div className="tpt-epaper-inside-feature">
          <StoryContainer
            preview={preview}
            href={`/news/${feature.id}`}
            className="tpt-epaper-inside-feature-grid"
          >
            {feature.image && (
              <div className="tpt-epaper-inside-photo">
                <NewsImage
                  src={feature.image}
                  maxWidth={preview ? 240 : 680}
                  alt={preview ? "" : feature.title}
                  loading="lazy"
                />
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
              {!preview && (
                <span className="tpt-epaper-readmore">
                  সম্পূর্ণ প্রতিবেদন পড়ুন <ExternalLink size={12} />
                </span>
              )}
            </div>
          </StoryContainer>
        </div>
      )}

      {others.length > 0 && (
        <div className="tpt-epaper-inside-grid">
          {others.map((story) => (
            <StoryContainer
              key={story.id}
              preview={preview}
              href={`/news/${story.id}`}
              className="tpt-epaper-fold-card"
            >
              {story.image && (
                <div className="tpt-epaper-thumb">
                  <NewsImage
                    src={story.image}
                    maxWidth={preview ? 180 : 420}
                    alt={preview ? "" : story.title}
                    loading="lazy"
                  />
                </div>
              )}
              {story.categoryLabel && (
                <span className="tpt-epaper-kicker">{story.categoryLabel}</span>
              )}
              <h3>{story.title}</h3>
              <p>{storyExcerpt(story, 150)}</p>
              <time>{story.publishedAt}</time>
            </StoryContainer>
          ))}
        </div>
      )}

      <footer className="tpt-epaper-sheet-footer">
        <span>© ২০২৬ THE PRESS TIME (দ্য প্রেস টাইম)</span>
        <span>
          পৃষ্ঠা {toBnDigits(page.number)} — {page.subtitle}
        </span>
      </footer>
    </article>
  );
}

function ScaledBroadsheet({ children, zoom, readerMode }) {
  const viewportRef = useRef(null);
  const sheetRef = useRef(null);
  const [viewportWidth, setViewportWidth] = useState(BROADSHEET_WIDTH);
  const [sheetHeight, setSheetHeight] = useState(0);

  useEffect(() => {
    const viewport = viewportRef.current;
    const sheet = sheetRef.current;
    if (!viewport || !sheet || typeof ResizeObserver === "undefined") return;

    const measure = () => {
      setViewportWidth(viewport.clientWidth || BROADSHEET_WIDTH);
      setSheetHeight(sheet.offsetHeight || 0);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, [readerMode, zoom, children]);

  if (readerMode) {
    return (
      <div className="tpt-epaper-reader-wrap" ref={viewportRef}>
        <div ref={sheetRef}>{children}</div>
      </div>
    );
  }

  const fitScale =
    viewportWidth > 0 ? Math.min(1, viewportWidth / BROADSHEET_WIDTH) : 1;
  const effectiveScale = fitScale * (zoom / 100);
  const needsTransform = Math.abs(effectiveScale - 1) > 0.005;
  const scaledWidth = Math.floor(BROADSHEET_WIDTH * effectiveScale);
  const scaledHeight =
    sheetHeight > 0 ? Math.ceil(sheetHeight * effectiveScale) : undefined;

  return (
    <div
      ref={viewportRef}
      className={`tpt-epaper-scroll-stage ${zoom > 100 ? "is-zoomed" : ""}`}
    >
      <div
        className="tpt-epaper-scale-box"
        style={
          needsTransform
            ? { width: `${scaledWidth}px`, height: scaledHeight ? `${scaledHeight}px` : "auto" }
            : { width: "100%" }
        }
      >
        <div
          ref={sheetRef}
          className="tpt-epaper-scale-inner"
          style={
            needsTransform
              ? {
                  width: `${BROADSHEET_WIDTH}px`,
                  transform: `scale(${effectiveScale})`,
                  transformOrigin: "top left",
                }
              : { width: "100%" }
          }
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export default function PrintEdition() {
  const {
    articles,
    categories,
    articlesLoading,
    error,
    dateLabel,
    bengaliDateLabel,
  } = useNews();
  const [selectedEdition, setSelectedEdition] = useState("full");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDay, setSelectedDay] = useState("latest");
  const [activePage, setActivePage] = useState(1);
  const [viewAll, setViewAll] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [readerMode, setReaderMode] = useState(false);
  const viewerTopRef = useRef(null);

  const availableDays = useMemo(() => getEditionDays(articles, 30), [articles]);

  const editionStories = useMemo(() => {
    let list =
      selectedDay === "latest"
        ? articles.slice(0, 33)
        : articles.filter(
            (a) =>
              (a.publicationDate || publicationDate(a.publishedISO)) === selectedDay
          );

    if (selectedCategory !== "all") {
      list = list.filter((a) => a.category === selectedCategory);
    }
    if (selectedEdition === "first") {
      list = list.slice(0, 9);
    }
    return list;
  }, [articles, selectedDay, selectedCategory, selectedEdition]);

  const pages = useMemo(() => buildEditionPages(editionStories), [editionStories]);
  const safePageNumber = Math.min(Math.max(1, activePage), Math.max(1, pages.length));
  const visiblePages = viewAll
    ? pages
    : pages.filter((p) => p.number === safePageNumber);

  const editionLabel =
    selectedDay === "latest"
      ? dateLabel || "সর্বশেষ সংস্করণ"
      : formatFullBanglaDate(selectedDay);

  function selectPage(pageNum, scrollToViewer = false) {
    setViewAll(false);
    setActivePage(Math.min(Math.max(1, pageNum), Math.max(1, pages.length)));
    if (scrollToViewer && viewerTopRef.current) {
      viewerTopRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <>
      <PageMetadata
        title="ই-পেপার (E-Paper) | THE PRESS TIME"
        description="THE PRESS TIME-এর স্বয়ংক্রিয় ডিজিটাল ই-পেপার ও ব্রডশিট সংস্করণ।"
      />
      <Header />
      <main className="site-width tpt-epaper-workspace">
        {/* Row 1: Compact Demo-Matched Control Bar */}
        <div className="tpt-epaper-bar tpt-print-hide" ref={viewerTopRef}>
          <div className="tpt-epaper-selects">
            <label className="tpt-epaper-pill-select" aria-label="সংস্করণ নির্বাচন">
              <ClipboardList size={15} className="text-[#142C49] shrink-0" />
              <select
                value={selectedEdition}
                onChange={(e) => {
                  setSelectedEdition(e.target.value);
                  setActivePage(1);
                }}
              >
                <option value="full">মূল সংস্করণ (সব পাতা)</option>
                <option value="first">১ম সংস্করণ (প্রথম পাতা)</option>
              </select>
            </label>

            <label className="tpt-epaper-pill-select" aria-label="বিভাগ নির্বাচন">
              <BookOpen size={15} className="text-[#142C49] shrink-0" />
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setActivePage(1);
                }}
              >
                <option value="all">সকল বিভাগ</option>
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="tpt-epaper-pill-select" aria-label="তারিখ নির্বাচন">
              <Calendar size={15} className="text-[#142C49] shrink-0" />
              <select
                value={selectedDay}
                onChange={(e) => {
                  setSelectedDay(e.target.value);
                  setActivePage(1);
                }}
              >
                <option value="latest">
                  সর্বশেষ ({toBnDigits(Math.min(articles.length, 33))})
                </option>
                {availableDays.map(([day, count]) => (
                  <option key={day} value={day}>
                    {formatCompactBanglaDate(day)} ({toBnDigits(count)})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="tpt-epaper-actions">
            <button
              type="button"
              onClick={() => setViewAll((v) => !v)}
              className={`tpt-epaper-grid-toggle ${viewAll ? "is-active" : ""}`}
              title={viewAll ? "এক পাতা দেখুন" : "সব পাতা একসাথে দেখুন"}
              aria-label={viewAll ? "এক পাতা দেখুন" : "সব পাতা একসাথে দেখুন"}
            >
              <LayoutGrid size={17} />
            </button>

            <div className="tpt-epaper-zoom" role="group" aria-label="জুম নিয়ন্ত্রণ">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(85, z - 15))}
                disabled={readerMode || zoom <= 85}
                title="ছোট করুন"
                aria-label="ছোট করুন"
              >
                <ZoomOut size={15} />
              </button>
              <span>{toBnDigits(zoom)}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(175, z + 15))}
                disabled={readerMode || zoom >= 175}
                title="বড় করুন"
                aria-label="বড় করুন"
              >
                <ZoomIn size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setReaderMode((r) => !r)}
              className={`tpt-epaper-btn ${readerMode ? "is-active" : ""}`}
              title={readerMode ? "ব্রডশিট ভিউ" : "সহজ পাঠ মোড"}
            >
              <MonitorSmartphone size={15} />
              <span className="hidden sm:inline">
                {readerMode ? "ব্রডশিট" : "রিডার ভিউ"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="tpt-epaper-btn is-primary"
            >
              <Printer size={15} />
              <span className="hidden sm:inline">প্রিন্ট / PDF</span>
            </button>
          </div>
        </div>

        {/* Row 2: Compact Numbered Page Strip (< ১ ২ ৩ ... >) */}
        {pages.length > 0 && (
          <nav className="tpt-epaper-numstrip tpt-print-hide" aria-label="পৃষ্ঠা নম্বর">
            <button
              type="button"
              className="tpt-epaper-num-btn"
              disabled={viewAll || safePageNumber <= 1}
              onClick={() => selectPage(safePageNumber - 1)}
              aria-label="আগের পাতা"
            >
              <ChevronLeft size={16} />
            </button>

            <div className="tpt-epaper-num-list">
              {pages.map((p) => (
                <button
                  key={p.number}
                  type="button"
                  title={`${p.title} — ${p.subtitle}`}
                  onClick={() => selectPage(p.number)}
                  className={`tpt-epaper-num-btn ${
                    !viewAll && safePageNumber === p.number ? "is-active" : ""
                  }`}
                >
                  {toBnDigits(p.number)}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="tpt-epaper-num-btn"
              disabled={viewAll || safePageNumber >= pages.length}
              onClick={() => selectPage(safePageNumber + 1)}
              aria-label="পরের পাতা"
            >
              <ChevronRight size={16} />
            </button>

            <span className="tpt-epaper-page-meta">
              <Newspaper size={14} className="text-[#C92332]" />
              <span>
                {viewAll
                  ? `সব পাতা (${toBnDigits(pages.length)})`
                  : `${pages[safePageNumber - 1]?.title || ""} • ${toBnDigits(safePageNumber)}/${toBnDigits(pages.length)}`}
              </span>
            </span>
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

        {/* Framed Broadsheet Stage with Floating Red Side Flip Arrows */}
        {pages.length > 0 && (
          <div className="tpt-epaper-viewer">
            {!viewAll && pages.length > 1 && safePageNumber > 1 && (
              <button
                type="button"
                className="tpt-epaper-edge-arrow is-left tpt-print-hide"
                onClick={() => selectPage(safePageNumber - 1, true)}
                aria-label="আগের পাতা"
                title="আগের পাতা"
              >
                <ChevronLeft size={22} />
              </button>
            )}

            {!viewAll && pages.length > 1 && safePageNumber < pages.length && (
              <button
                type="button"
                className="tpt-epaper-edge-arrow is-right tpt-print-hide"
                onClick={() => selectPage(safePageNumber + 1, true)}
                aria-label="পরের পাতা"
                title="পরের পাতা"
              >
                <ChevronRight size={22} />
              </button>
            )}

            <div className="tpt-epaper-stage">
              {visiblePages.map((page) => (
                <ScaledBroadsheet
                  key={page.number}
                  zoom={zoom}
                  readerMode={readerMode}
                >
                  {page.kind === "front" ? (
                    <FrontPageSheet
                      page={page}
                      editionLabel={editionLabel}
                      bengaliDateLabel={
                        selectedDay === "latest" ? bengaliDateLabel : ""
                      }
                      totalPages={pages.length}
                    />
                  ) : (
                    <InsidePageSheet
                      page={page}
                      editionLabel={editionLabel}
                      totalPages={pages.length}
                    />
                  )}
                </ScaledBroadsheet>
              ))}
            </div>
          </div>
        )}

        {/* Bottom "সকল পাতা" (All Pages Miniature Preview Strip) */}
        {pages.length > 0 && (
          <section
            id="epaper-all-pages"
            className="tpt-epaper-allpages tpt-print-hide"
            aria-label="সকল পাতা"
          >
            <div className="tpt-epaper-allpages-banner">
              <span>সকল পাতা</span>
              <small>যেকোনো পাতায় ক্লিক করে পড়ুন ({toBnDigits(pages.length)} পৃষ্ঠা)</small>
            </div>

            <div className="tpt-epaper-thumb-strip">
              {pages.map((page) => {
                const isSelected = !viewAll && safePageNumber === page.number;
                return (
                  <button
                    key={page.number}
                    type="button"
                    onClick={() => selectPage(page.number, true)}
                    className={`tpt-epaper-thumb-card ${isSelected ? "is-active" : ""}`}
                    aria-label={`${page.title} দেখুন`}
                  >
                    <span className="tpt-epaper-thumb-badge">
                      {toBnDigits(page.number)}
                    </span>
                    <div className="tpt-epaper-thumb-viewport" aria-hidden="true">
                      <div className="tpt-epaper-thumb-scale">
                        {page.kind === "front" ? (
                          <FrontPageSheet
                            page={page}
                            editionLabel={editionLabel}
                            bengaliDateLabel={
                              selectedDay === "latest" ? bengaliDateLabel : ""
                            }
                            totalPages={pages.length}
                            preview
                          />
                        ) : (
                          <InsidePageSheet
                            page={page}
                            editionLabel={editionLabel}
                            totalPages={pages.length}
                            preview
                          />
                        )}
                      </div>
                    </div>
                    <div className="tpt-epaper-thumb-caption">
                      <strong>{page.title}</strong>
                      <span>{page.subtitle}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
