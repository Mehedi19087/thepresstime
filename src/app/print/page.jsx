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
  LayoutGrid,
  MonitorSmartphone,
  Newspaper,
  Printer,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

const BROADSHEET_WIDTH = 840;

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
  const stories = page.stories || [];
  const lead = stories[0];
  const col4Story = stories[1];
  const rightHero = stories.slice(2).find((s) => s.image) || stories[2];
  const remaining = stories.filter(
    (s) => s && s.id !== lead?.id && s.id !== col4Story?.id && s.id !== rightHero?.id
  );
  const midLeft = remaining[0];
  const midRightA = remaining[1];
  const midRightB = remaining[2];
  const bottomLeft = remaining[3];
  const bottomMid = remaining[4];
  const bottomRight = remaining[5];

  const earLeft = col4Story || midLeft || lead;
  const earRight = rightHero || midRightA || stories[1];

  const leadBodyText =
    Array.isArray(lead?.content) && lead.content.length > 0
      ? lead.content.slice(0, 3)
      : lead?.subtitle
      ? [lead.subtitle]
      : [];

  const summaryPoints = lead?.aiSummary
    ? lead.aiSummary
        .split(/(?<=[।!?])\s+|\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];

  return (
    <article className="tpt-epaper-sheet">
      {/* Compact Kalbela-Style Print Masthead */}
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
                    maxWidth={preview ? 120 : 160}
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
            <div className="tpt-epaper-date-strip">
              <span>ঢাকা, বাংলাদেশ</span>
              <span>|</span>
              <span>
                {editionLabel}
                {bengaliDateLabel ? ` • ${bengaliDateLabel}` : ""}
              </span>
              <span>|</span>
              <span>পৃষ্ঠা {toBnDigits(page.number)}/{toBnDigits(totalPages)}</span>
              <span>|</span>
              <span>thepresstime.com</span>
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
                    maxWidth={preview ? 120 : 160}
                    alt={preview ? "" : earRight.title}
                    loading="lazy"
                  />
                )}
              </StoryContainer>
            )}
          </div>
        </div>
      </header>

      {/* Band 1: 6-Column Dense Print Upper Fold */}
      <div className="tpt-print-row-1">
        {lead && (
          <div className="tpt-print-lead-col">
            <StoryContainer
              preview={preview}
              href={`/news/${lead.id}`}
              className="tpt-epaper-story-link"
            >
              {lead.categoryLabel && (
                <span className="tpt-print-kicker">{lead.categoryLabel}</span>
              )}
              <h2 className="tpt-print-lead-headline">{lead.title}</h2>
              <div className="tpt-print-byline">
                <span>{lead.author}</span>
                <span>•</span>
                <time>{lead.publishedAt}</time>
              </div>

              <div className="tpt-print-lead-columns">
                {lead.image && (
                  <figure className="tpt-print-inline-photo">
                    <NewsImage
                      src={lead.image}
                      maxWidth={preview ? 220 : 480}
                      alt={preview ? "" : lead.title}
                      loading={preview ? "lazy" : "eager"}
                      fetchPriority={preview ? "auto" : "high"}
                    />
                  </figure>
                )}
                {summaryPoints.length > 0 && (
                  <div className="tpt-print-callout">
                    <strong>এক নজরে</strong>
                    <ul>
                      {summaryPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {leadBodyText.map((p, idx) => (
                  <p key={idx} className={idx === 0 ? "tpt-print-dropcap" : ""}>
                    {p.length > 260 ? `${p.slice(0, 260).trim()}…` : p}
                  </p>
                ))}
              </div>
            </StoryContainer>
          </div>
        )}

        {col4Story && (
          <div className="tpt-print-mid-col">
            <StoryContainer
              preview={preview}
              href={`/news/${col4Story.id}`}
              className="tpt-epaper-story-link"
            >
              {col4Story.categoryLabel && (
                <span className="tpt-print-kicker">{col4Story.categoryLabel}</span>
              )}
              <h3 className="tpt-print-sub-headline">{col4Story.title}</h3>
              <div className="tpt-print-byline">
                <span>{col4Story.author}</span>
              </div>
              <p className="tpt-print-body-text">{storyExcerpt(col4Story, 250)}</p>
            </StoryContainer>
          </div>
        )}

        {rightHero && (
          <div className="tpt-print-right-hero">
            <StoryContainer
              preview={preview}
              href={`/news/${rightHero.id}`}
              className="tpt-epaper-story-link"
            >
              {rightHero.image && (
                <figure className="tpt-print-tall-photo">
                  <NewsImage
                    src={rightHero.image}
                    maxWidth={preview ? 240 : 520}
                    alt={preview ? "" : rightHero.title}
                    loading="lazy"
                  />
                  {rightHero.caption && <figcaption>{rightHero.caption}</figcaption>}
                </figure>
              )}
              {rightHero.categoryLabel && (
                <span className="tpt-print-kicker">{rightHero.categoryLabel}</span>
              )}
              <h3 className="tpt-print-sub-headline is-bold">{rightHero.title}</h3>
              <p className="tpt-print-body-text">{storyExcerpt(rightHero, 150)}</p>
            </StoryContainer>
          </div>
        )}
      </div>

      {/* Band 2: Middle Broadsheet Row (Wide Photo Story + Twin Dense Columns) */}
      {(midLeft || midRightA || midRightB) && (
        <div className="tpt-print-row-2">
          {midLeft && (
            <div className="tpt-print-mid-feature">
              <StoryContainer
                preview={preview}
                href={`/news/${midLeft.id}`}
                className="tpt-epaper-story-link"
              >
                {midLeft.image && (
                  <figure className="tpt-print-wide-photo">
                    <NewsImage
                      src={midLeft.image}
                      maxWidth={preview ? 260 : 560}
                      alt={preview ? "" : midLeft.title}
                      loading="lazy"
                    />
                  </figure>
                )}
                {midLeft.categoryLabel && (
                  <span className="tpt-print-kicker">{midLeft.categoryLabel}</span>
                )}
                <h3 className="tpt-print-mid-headline">{midLeft.title}</h3>
                <div className="tpt-print-2col-body">
                  <p>{storyExcerpt(midLeft, 240)}</p>
                </div>
              </StoryContainer>
            </div>
          )}

          {(midRightA || midRightB) && (
            <div className="tpt-print-twin-cols">
              {midRightA && (
                <StoryContainer
                  preview={preview}
                  href={`/news/${midRightA.id}`}
                  className="tpt-print-cell"
                >
                  {midRightA.categoryLabel && (
                    <span className="tpt-print-kicker">{midRightA.categoryLabel}</span>
                  )}
                  <h3 className="tpt-print-sub-headline">{midRightA.title}</h3>
                  <p className="tpt-print-body-text">{storyExcerpt(midRightA, 210)}</p>
                </StoryContainer>
              )}

              {midRightB && (
                <StoryContainer
                  preview={preview}
                  href={`/news/${midRightB.id}`}
                  className="tpt-print-cell"
                >
                  {midRightB.image && (
                    <div className="tpt-print-mini-thumb">
                      <NewsImage
                        src={midRightB.image}
                        maxWidth={preview ? 140 : 280}
                        alt={preview ? "" : midRightB.title}
                        loading="lazy"
                      />
                    </div>
                  )}
                  {midRightB.categoryLabel && (
                    <span className="tpt-print-kicker">{midRightB.categoryLabel}</span>
                  )}
                  <h3 className="tpt-print-sub-headline">{midRightB.title}</h3>
                  <p className="tpt-print-body-text">{storyExcerpt(midRightB, 175)}</p>
                </StoryContainer>
              )}
            </div>
          )}
        </div>
      )}

      {/* Band 3: Lower Broadsheet Row (Multi-Column + Tinted Special Feature) */}
      {(bottomLeft || bottomMid || bottomRight) && (
        <div className="tpt-print-row-3">
          {bottomLeft && (
            <StoryContainer
              preview={preview}
              href={`/news/${bottomLeft.id}`}
              className="tpt-print-cell"
            >
              {bottomLeft.categoryLabel && (
                <span className="tpt-print-kicker">{bottomLeft.categoryLabel}</span>
              )}
              <h3 className="tpt-print-sub-headline is-lg">{bottomLeft.title}</h3>
              <p className="tpt-print-body-text">{storyExcerpt(bottomLeft, 210)}</p>
            </StoryContainer>
          )}

          {bottomMid && (
            <StoryContainer
              preview={preview}
              href={`/news/${bottomMid.id}`}
              className="tpt-print-cell"
            >
              {bottomMid.image && (
                <div className="tpt-print-mini-thumb">
                  <NewsImage
                    src={bottomMid.image}
                    maxWidth={preview ? 140 : 280}
                    alt={preview ? "" : bottomMid.title}
                    loading="lazy"
                  />
                </div>
              )}
              {bottomMid.categoryLabel && (
                <span className="tpt-print-kicker">{bottomMid.categoryLabel}</span>
              )}
              <h3 className="tpt-print-sub-headline">{bottomMid.title}</h3>
              <p className="tpt-print-body-text">{storyExcerpt(bottomMid, 170)}</p>
            </StoryContainer>
          )}

          {bottomRight && (
            <StoryContainer
              preview={preview}
              href={`/news/${bottomRight.id}`}
              className="tpt-print-cell is-tinted"
            >
              {bottomRight.categoryLabel && (
                <span className="tpt-print-kicker">{bottomRight.categoryLabel}</span>
              )}
              <h3 className="tpt-print-sub-headline is-lg">{bottomRight.title}</h3>
              <div className="tpt-print-tinted-inner">
                {bottomRight.image && (
                  <NewsImage
                    src={bottomRight.image}
                    maxWidth={preview ? 140 : 240}
                    alt={preview ? "" : bottomRight.title}
                    loading="lazy"
                  />
                )}
                <p className="tpt-print-body-text">{storyExcerpt(bottomRight, 190)}</p>
              </div>
            </StoryContainer>
          )}
        </div>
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
                  maxWidth={preview ? 220 : 540}
                  alt={preview ? "" : feature.title}
                  loading="lazy"
                />
              </div>
            )}
            <div>
              {feature.categoryLabel && (
                <span className="tpt-print-kicker">{feature.categoryLabel}</span>
              )}
              <h2>{feature.title}</h2>
              <div className="tpt-print-byline">
                <span>{feature.author}</span>
                <span>•</span>
                <time>{feature.publishedAt}</time>
              </div>
              <div className="tpt-print-2col-body">
                <p>{storyExcerpt(feature, 300)}</p>
              </div>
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
              className="tpt-print-cell"
            >
              {story.image && (
                <div className="tpt-print-mini-thumb">
                  <NewsImage
                    src={story.image}
                    maxWidth={preview ? 160 : 320}
                    alt={preview ? "" : story.title}
                    loading="lazy"
                  />
                </div>
              )}
              {story.categoryLabel && (
                <span className="tpt-print-kicker">{story.categoryLabel}</span>
              )}
              <h3 className="tpt-print-sub-headline">{story.title}</h3>
              <p className="tpt-print-body-text">{storyExcerpt(story, 165)}</p>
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
            : { width: `${BROADSHEET_WIDTH}px`, maxWidth: "100%" }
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

        {/* Framed Broadsheet Stage with Sticky Always-Visible Red Flip Arrows */}
        {pages.length > 0 && (
          <div className="tpt-epaper-viewer">
            {!viewAll && pages.length > 1 && (
              <div className="tpt-epaper-sticky-arrows tpt-print-hide">
                {safePageNumber > 1 && (
                  <button
                    type="button"
                    className="tpt-epaper-edge-arrow is-left"
                    onClick={() => selectPage(safePageNumber - 1, true)}
                    aria-label="আগের পাতা"
                    title="আগের পাতা"
                  >
                    <ChevronLeft size={22} />
                  </button>
                )}

                {safePageNumber < pages.length && (
                  <button
                    type="button"
                    className="tpt-epaper-edge-arrow is-right"
                    onClick={() => selectPage(safePageNumber + 1, true)}
                    aria-label="পরের পাতা"
                    title="পরের পাতা"
                  >
                    <ChevronRight size={22} />
                  </button>
                )}
              </div>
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
