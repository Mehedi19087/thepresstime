import { useEffect, useMemo, useRef, useState } from "react";
import PageMetadata from "@/components/common/PageMetadata";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import NewsImage from "@/components/news/NewsImage";
import NewsState from "@/components/news/NewsState";
import EpaperStoryPanel from "@/components/news/EpaperStoryPanel";
import { useNews } from "@/components/news/NewsProvider";
import { getArticle } from "@/lib/news";
import { publicationDate } from "@/lib/news-format";
import {
  buildEditionPages,
  formatCompactBanglaDate,
  formatFullBanglaDate,
  getEditionDays,
  storyExcerpt,
  storyParagraphs,
  toBnDigits,
} from "@/lib/epaper";
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Layers,
  MonitorSmartphone,
  Printer,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

const BROADSHEET_WIDTH = 840;

function StoryContainer({
  preview,
  story,
  selected = false,
  onSelect,
  className = "",
  children,
}) {
  if (preview || !story) {
    return <div className={className}>{children}</div>;
  }
  const mergedClass = `${className} tpt-epaper-clickable ${selected ? "is-selected" : ""}`.trim();
  const handleSelect = () => onSelect?.(story);
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleSelect();
        }
      }}
      title="বিস্তারিত পড়তে ক্লিক করুন"
      aria-pressed={selected}
      className={mergedClass}
    >
      {children}
    </div>
  );
}

function FrontPageSheet({
  page,
  editionLabel,
  bengaliDateLabel,
  totalPages,
  selectedStoryId,
  onSelectStory,
  preview = false,
}) {
  const stories = page.stories || [];
  const lead = stories[0];
  const col4Story = stories[1];
  const rightHero = stories.slice(2).find((s) => s.image) || stories[2];
  const remaining = stories.filter(
    (s) => s && s.id !== lead?.id && s.id !== col4Story?.id && s.id !== rightHero?.id
  );
  const midLeft = remaining.find((s) => s.image) || remaining[0];
  const afterMidLeft = remaining.filter((s) => s && s.id !== midLeft?.id);
  const midRightA = afterMidLeft[0];
  const midRightB = afterMidLeft[1];
  const bottomLeft = afterMidLeft[2];
  const bottomMid = afterMidLeft[3];
  const bottomRight = afterMidLeft[4];

  const earLeft = col4Story || midLeft || lead;
  const earRight = rightHero || midRightA || stories[1];

  const leadParagraphs = storyParagraphs(lead, 6, 1350);
  const col4Paragraphs = storyParagraphs(col4Story, 4, 620);
  const midLeftParagraphs = storyParagraphs(midLeft, 4, 520);
  const midRightAParagraphs = storyParagraphs(midRightA, 3, 420);
  const midRightBParagraphs = storyParagraphs(midRightB, 3, 460);
  const bottomLeftParagraphs = storyParagraphs(bottomLeft, 3, 480);
  const bottomMidParagraphs = storyParagraphs(bottomMid, 3, 360);
  const bottomRightParagraphs = storyParagraphs(bottomRight, 4, 620);

  const summaryPoints = lead?.aiSummary
    ? lead.aiSummary
        .split(/(?<=[।!?])\s+|\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];

  const specialPoints = bottomRight?.aiSummary
    ? bottomRight.aiSummary
        .split(/(?<=[।!?])\s+|\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];

  return (
    <article className="tpt-epaper-sheet">
      {/* Kalbela-Style Classic Newspaper Masthead */}
      <header className="tpt-epaper-masthead">
        <div className="tpt-epaper-masthead-grid">
          <div className="tpt-epaper-ear-box">
            {earLeft && (
              <StoryContainer
                preview={preview}
                story={earLeft}
                selected={selectedStoryId === earLeft.id}
                onSelect={onSelectStory}
                className="tpt-epaper-ear-link"
              >
                {earLeft.image && (
                  <NewsImage
                    src={earLeft.image}
                    maxWidth={preview ? 110 : 160}
                    alt={preview ? "" : earLeft.title}
                    loading="lazy"
                  />
                )}
                <div className="tpt-epaper-ear-copy">
                  <strong>{earLeft.title}</strong>
                  <span className="tpt-epaper-ear-page">» পৃষ্ঠা ২</span>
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
              <span>ঢাকা, {editionLabel}</span>
              {bengaliDateLabel && (
                <>
                  <span>•</span>
                  <span>{bengaliDateLabel}</span>
                </>
              )}
              <span>•</span>
              <span>পৃষ্ঠা {toBnDigits(totalPages)}</span>
            </div>
            <div className="tpt-epaper-masthead-ribbon">
              <span>দৈনিক ডিজিটাল সংস্করণ</span>
              <span className="tpt-epaper-domain-pill">WWW.THEPRESSTIME.COM</span>
              <span>মূল্য: ফ্রি ই-পেপার</span>
            </div>
          </div>

          <div className="tpt-epaper-ear-box is-right">
            {earRight && (
              <StoryContainer
                preview={preview}
                story={earRight}
                selected={selectedStoryId === earRight.id}
                onSelect={onSelectStory}
                className="tpt-epaper-ear-link"
              >
                <div className="tpt-epaper-ear-copy">
                  <strong>{earRight.title}</strong>
                  <span className="tpt-epaper-ear-page">পৃষ্ঠা ৩ «</span>
                </div>
                {earRight.image && (
                  <NewsImage
                    src={earRight.image}
                    maxWidth={preview ? 110 : 160}
                    alt={preview ? "" : earRight.title}
                    loading="lazy"
                  />
                )}
              </StoryContainer>
            )}
          </div>
        </div>
      </header>

      {/* Band 1: Exact 6-Column Broadsheet Upper Fold (3-col Red Lead + 1-col Report + 2-col Tall Hero Photo) */}
      <div className="tpt-print-row-1">
        {lead && (
          <div className="tpt-print-lead-col">
            <StoryContainer
              preview={preview}
              story={lead}
              selected={selectedStoryId === lead.id}
              onSelect={onSelectStory}
              className="tpt-epaper-story-link"
            >
              <h2 className="tpt-print-lead-headline">{lead.title}</h2>
              <div className="tpt-print-byline">
                <span>{lead.categoryLabel || "প্রধান সংবাদ"}</span>
                <span>•</span>
                <span>{lead.author}</span>
              </div>

              <div className="tpt-print-lead-columns">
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
                {leadParagraphs.length > 0 ? (
                  leadParagraphs.map((p, idx) => (
                    <p key={idx} className={idx === 0 ? "tpt-print-dropcap" : ""}>
                      {p}
                    </p>
                  ))
                ) : (
                  <p className="tpt-print-dropcap">{storyExcerpt(lead, 420)}</p>
                )}
                <span className="tpt-print-cont">— এরপর পৃষ্ঠা ২ কলাম ৩</span>
              </div>
            </StoryContainer>
          </div>
        )}

        {col4Story && (
          <div className="tpt-print-mid-col">
            <StoryContainer
              preview={preview}
              story={col4Story}
              selected={selectedStoryId === col4Story.id}
              onSelect={onSelectStory}
              className="tpt-epaper-story-link"
            >
              {col4Story.categoryLabel && (
                <span className="tpt-print-overline">{col4Story.categoryLabel}</span>
              )}
              <h3 className="tpt-print-sub-headline">{col4Story.title}</h3>
              <div className="tpt-print-byline">
                <span>{col4Story.author}</span>
              </div>
              <div className="tpt-print-body-stack">
                {col4Paragraphs.length > 0 ? (
                  col4Paragraphs.map((p, idx) => <p key={idx}>{p}</p>)
                ) : (
                  <p>{storyExcerpt(col4Story, 340)}</p>
                )}
              </div>
              <span className="tpt-print-cont">— এরপর পৃষ্ঠা ২</span>
            </StoryContainer>
          </div>
        )}

        {rightHero && (
          <div className="tpt-print-right-hero">
            <StoryContainer
              preview={preview}
              story={rightHero}
              selected={selectedStoryId === rightHero.id}
              onSelect={onSelectStory}
              className="tpt-epaper-story-link"
            >
              {rightHero.image ? (
                <figure className="tpt-print-tall-photo">
                  <NewsImage
                    src={rightHero.image}
                    maxWidth={preview ? 240 : 540}
                    alt={preview ? "" : rightHero.title}
                    loading={preview ? "lazy" : "eager"}
                    fetchPriority={preview ? "auto" : "high"}
                  />
                  <figcaption>
                    <strong>{rightHero.title}</strong>
                    {rightHero.caption ? ` — ${rightHero.caption}` : ` — ${storyExcerpt(rightHero, 140)}`}
                  </figcaption>
                </figure>
              ) : (
                <>
                  <h3 className="tpt-print-sub-headline is-bold">{rightHero.title}</h3>
                  <p className="tpt-print-body-text">{storyExcerpt(rightHero, 360)}</p>
                </>
              )}
            </StoryContainer>
          </div>
        )}
      </div>

      {/* Band 2: Middle Broadsheet Fold (3-col Wide Photo Story + 1-col Text + 2-col Portrait Feature) */}
      {(midLeft || midRightA || midRightB) && (
        <div className="tpt-print-row-2">
          {midLeft && (
            <div className="tpt-print-mid-feature">
              <StoryContainer
                preview={preview}
                story={midLeft}
                selected={selectedStoryId === midLeft.id}
                onSelect={onSelectStory}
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
                    {midLeft.caption && <figcaption>{midLeft.caption}</figcaption>}
                  </figure>
                )}
                <h3 className="tpt-print-mid-headline">{midLeft.title}</h3>
                <div className="tpt-print-2col-body">
                  {midLeftParagraphs.length > 0 ? (
                    midLeftParagraphs.map((p, idx) => <p key={idx}>{p}</p>)
                  ) : (
                    <p>{storyExcerpt(midLeft, 340)}</p>
                  )}
                </div>
              </StoryContainer>
            </div>
          )}

          {midRightA && (
            <div className="tpt-print-mid-narrow">
              <StoryContainer
                preview={preview}
                story={midRightA}
                selected={selectedStoryId === midRightA.id}
                onSelect={onSelectStory}
                className="tpt-epaper-story-link"
              >
                <h3 className="tpt-print-sub-headline">{midRightA.title}</h3>
                <div className="tpt-print-byline">
                  <span>{midRightA.author}</span>
                </div>
                <div className="tpt-print-body-stack">
                  {midRightAParagraphs.length > 0 ? (
                    midRightAParagraphs.map((p, idx) => <p key={idx}>{p}</p>)
                  ) : (
                    <p>{storyExcerpt(midRightA, 300)}</p>
                  )}
                </div>
              </StoryContainer>
            </div>
          )}

          {midRightB && (
            <div className="tpt-print-mid-right-pair">
              <StoryContainer
                preview={preview}
                story={midRightB}
                selected={selectedStoryId === midRightB.id}
                onSelect={onSelectStory}
                className="tpt-epaper-story-link"
              >
                <h3 className="tpt-print-sub-headline is-bold">{midRightB.title}</h3>
                <div className="tpt-print-portrait-split">
                  <div className="tpt-print-body-stack">
                    {midRightBParagraphs.length > 0 ? (
                      midRightBParagraphs.map((p, idx) => <p key={idx}>{p}</p>)
                    ) : (
                      <p>{storyExcerpt(midRightB, 320)}</p>
                    )}
                  </div>
                  {midRightB.image && (
                    <figure className="tpt-print-portrait-photo">
                      <NewsImage
                        src={midRightB.image}
                        maxWidth={preview ? 140 : 280}
                        alt={preview ? "" : midRightB.title}
                        loading="lazy"
                      />
                    </figure>
                  )}
                </div>
              </StoryContainer>
            </div>
          )}
        </div>
      )}

      {/* Band 3: Lower Broadsheet Fold (2-col Report + 1-col Bottom Photo + 3-col Warm Special Feature Box) */}
      {(bottomLeft || bottomMid || bottomRight) && (
        <div className="tpt-print-row-3">
          {bottomLeft && (
            <div className="tpt-print-bottom-left">
              <StoryContainer
                preview={preview}
                story={bottomLeft}
                selected={selectedStoryId === bottomLeft.id}
                onSelect={onSelectStory}
                className="tpt-epaper-story-link"
              >
                <h3 className="tpt-print-sub-headline is-lg">{bottomLeft.title}</h3>
                <div className="tpt-print-byline">
                  <span>{bottomLeft.author}</span>
                </div>
                <div className="tpt-print-2col-body">
                  {bottomLeftParagraphs.length > 0 ? (
                    bottomLeftParagraphs.map((p, idx) => <p key={idx}>{p}</p>)
                  ) : (
                    <p>{storyExcerpt(bottomLeft, 340)}</p>
                  )}
                </div>
              </StoryContainer>
            </div>
          )}

          {bottomMid && (
            <div className="tpt-print-bottom-mid">
              <StoryContainer
                preview={preview}
                story={bottomMid}
                selected={selectedStoryId === bottomMid.id}
                onSelect={onSelectStory}
                className="tpt-epaper-story-link"
              >
                <h3 className="tpt-print-sub-headline">{bottomMid.title}</h3>
                <div className="tpt-print-body-stack">
                  {bottomMidParagraphs.length > 0 ? (
                    bottomMidParagraphs.map((p, idx) => <p key={idx}>{p}</p>)
                  ) : (
                    <p>{storyExcerpt(bottomMid, 240)}</p>
                  )}
                </div>
                {bottomMid.image && (
                  <div className="tpt-print-bottom-thumb">
                    <NewsImage
                      src={bottomMid.image}
                      maxWidth={preview ? 140 : 260}
                      alt={preview ? "" : bottomMid.title}
                      loading="lazy"
                    />
                  </div>
                )}
              </StoryContainer>
            </div>
          )}

          {bottomRight && (
            <div className="tpt-print-bottom-special">
              <StoryContainer
                preview={preview}
                story={bottomRight}
                selected={selectedStoryId === bottomRight.id}
                onSelect={onSelectStory}
                className="tpt-epaper-story-link"
              >
                <h3 className="tpt-print-special-headline">{bottomRight.title}</h3>
                <div className="tpt-print-special-top">
                  {bottomRight.image && (
                    <figure className="tpt-print-special-photo">
                      <NewsImage
                        src={bottomRight.image}
                        maxWidth={preview ? 160 : 320}
                        alt={preview ? "" : bottomRight.title}
                        loading="lazy"
                      />
                    </figure>
                  )}
                  <div className="tpt-print-special-highlights">
                    <span className="tpt-print-special-tag">
                      {bottomRight.categoryLabel || "বিশেষ প্রতিবেদন"}
                    </span>
                    {specialPoints.length > 0 ? (
                      <ul>
                        {specialPoints.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>{storyExcerpt(bottomRight, 200)}</p>
                    )}
                  </div>
                </div>
                <div className="tpt-print-3col-body">
                  {bottomRightParagraphs.length > 0 ? (
                    bottomRightParagraphs.map((p, idx) => <p key={idx}>{p}</p>)
                  ) : (
                    <p>{storyExcerpt(bottomRight, 380)}</p>
                  )}
                </div>
              </StoryContainer>
            </div>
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

function InsidePageSheet({
  page,
  editionLabel,
  totalPages,
  selectedStoryId,
  onSelectStory,
  preview = false,
}) {
  const feature = page.stories[0];
  const others = page.stories.slice(1);
  const featureParagraphs = storyParagraphs(feature, 5, 850);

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
            story={feature}
            selected={selectedStoryId === feature.id}
            onSelect={onSelectStory}
            className="tpt-epaper-story-link"
          >
            <h2 className="tpt-epaper-inside-headline">{feature.title}</h2>
            <div className="tpt-print-byline">
              <span>{feature.categoryLabel || page.subtitle}</span>
              <span>•</span>
              <span>{feature.author}</span>
            </div>
            <div className="tpt-epaper-inside-feature-grid">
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
              <div className="tpt-print-2col-body">
                {featureParagraphs.length > 0 ? (
                  featureParagraphs.map((p, idx) => <p key={idx}>{p}</p>)
                ) : (
                  <p>{storyExcerpt(feature, 420)}</p>
                )}
              </div>
            </div>
          </StoryContainer>
        </div>
      )}

      {others.length > 0 && (
        <div className="tpt-epaper-inside-grid">
          {others.map((story) => {
            const paras = storyParagraphs(story, 3, 420);
            return (
              <StoryContainer
                key={story.id}
                preview={preview}
                story={story}
                selected={selectedStoryId === story.id}
                onSelect={onSelectStory}
                className="tpt-print-inside-cell"
              >
                {story.image && (
                  <div className="tpt-print-mini-thumb">
                    <NewsImage
                      src={story.image}
                      maxWidth={preview ? 150 : 300}
                      alt={preview ? "" : story.title}
                      loading="lazy"
                    />
                  </div>
                )}
                <h3 className="tpt-print-sub-headline">{story.title}</h3>
                <div className="tpt-print-byline">
                  <span>{story.author}</span>
                </div>
                <div className="tpt-print-body-stack">
                  {paras.length > 0 ? (
                    paras.map((p, idx) => <p key={idx}>{p}</p>)
                  ) : (
                    <p>{storyExcerpt(story, 260)}</p>
                  )}
                </div>
              </StoryContainer>
            );
          })}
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
  const [hydratedById, setHydratedById] = useState({});
  const [selectedStoryId, setSelectedStoryId] = useState(null);
  const [loadingStoryId, setLoadingStoryId] = useState(null);
  const [errorStoryId, setErrorStoryId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const viewerTopRef = useRef(null);

  const availableDays = useMemo(() => getEditionDays(articles, 30), [articles]);

  const enrichedArticles = useMemo(() => {
    if (Object.keys(hydratedById).length === 0) return articles;
    return articles.map((item) => (hydratedById[item.id] ? { ...item, ...hydratedById[item.id] } : item));
  }, [articles, hydratedById]);

  const editionStories = useMemo(() => {
    let list =
      selectedDay === "latest"
        ? enrichedArticles.slice(0, 33)
        : enrichedArticles.filter(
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
  }, [enrichedArticles, selectedDay, selectedCategory, selectedEdition]);

  const pages = useMemo(() => buildEditionPages(editionStories), [editionStories]);
  const safePageNumber = Math.min(Math.max(1, activePage), Math.max(1, pages.length));
  const currentPage = pages.find((p) => p.number === safePageNumber) || null;
  const pageStories = useMemo(() => currentPage?.stories || [], [currentPage]);
  const visiblePages = viewAll
    ? pages
    : pages.filter((p) => p.number === safePageNumber);

  const selectedStory = useMemo(() => {
    if (selectedStoryId) {
      const fromPage = pageStories.find((s) => s.id === selectedStoryId);
      if (fromPage) return fromPage;
      const fromEdition = editionStories.find((s) => s.id === selectedStoryId);
      if (fromEdition) return fromEdition;
    }
    return pageStories[0] || null;
  }, [selectedStoryId, pageStories, editionStories]);

  // Keep selected story synced to the active page's lead story when switching pages or filters.
  useEffect(() => {
    if (pageStories.length === 0) return;
    if (!selectedStoryId || !pageStories.some((s) => s.id === selectedStoryId)) {
      setSelectedStoryId(pageStories[0].id);
    }
  }, [pageStories, selectedStoryId]);

  // Hydrate full multi-paragraph body text for all stories on the active E-Paper page
  // so both broadsheet columns and the right-side reader show complete news text.
  useEffect(() => {
    if (!pageStories.length) return;
    const toFetch = pageStories.filter(
      (s) =>
        s?.id &&
        (!Array.isArray(s.content) || s.content.length === 0) &&
        !hydratedById[s.id]
    );
    if (toFetch.length === 0) return;

    const controller = new AbortController();
    Promise.allSettled(
      toFetch.map((s) =>
        getArticle(s.id, controller.signal).then((result) => ({
          id: s.id,
          article: result?.article || null,
        }))
      )
    ).then((results) => {
      if (controller.signal.aborted) return;
      const updates = {};
      for (const r of results) {
        if (r.status === "fulfilled" && r.value?.article) {
          updates[r.value.id] = r.value.article;
        }
      }
      if (Object.keys(updates).length > 0) {
        setHydratedById((prev) => ({ ...prev, ...updates }));
      }
    });

    return () => controller.abort();
  }, [pageStories, hydratedById]);

  // Ensure the currently selected story always fetches full uncut article content.
  useEffect(() => {
    const id = selectedStory?.id;
    if (!id) return;
    const hasFull =
      Boolean(selectedStory.contentHtml) ||
      (Array.isArray(selectedStory.content) && selectedStory.content.length > 0);
    if (hasFull || hydratedById[id]) {
      setLoadingStoryId((cur) => (cur === id ? null : cur));
      return;
    }

    const controller = new AbortController();
    setLoadingStoryId(id);
    setErrorStoryId((cur) => (cur === id ? null : cur));
    getArticle(id, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        if (result?.article) {
          setHydratedById((prev) => ({ ...prev, [id]: result.article }));
        } else {
          setErrorStoryId(id);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setErrorStoryId(id);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingStoryId((cur) => (cur === id ? null : cur));
        }
      });

    return () => controller.abort();
  }, [selectedStory, hydratedById]);

  // Close reader/expand modal on Escape and lock background scroll while open.
  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modalOpen]);

  function handleSelectStory(story) {
    if (!story?.id) return;
    setSelectedStoryId(story.id);
    // On mobile/tablet (< 1024px) or when viewing all pages as a grid, open the detail modal.
    if (
      viewAll ||
      (typeof window !== "undefined" && window.innerWidth < 1024)
    ) {
      setModalOpen(true);
    }
  }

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
        {/* Row 1: Clean Kalbela-Matched Control Bar */}
        <div className="tpt-epaper-bar tpt-print-hide" ref={viewerTopRef}>
          <div className="tpt-epaper-selects">
            <label className="tpt-epaper-pill-select" aria-label="সংস্করণ নির্বাচন">
              <ClipboardList size={15} className="text-[#111827] shrink-0" />
              <select
                value={selectedEdition}
                onChange={(e) => {
                  setSelectedEdition(e.target.value);
                  setActivePage(1);
                }}
              >
                <option value="full">১ম সংস্করণ</option>
                <option value="first">প্রথম পাতা</option>
              </select>
            </label>

            <label className="tpt-epaper-pill-select" aria-label="বিভাগ নির্বাচন">
              <BookOpen size={15} className="text-[#111827] shrink-0" />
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
              <Calendar size={15} className="text-[#111827] shrink-0" />
              <select
                value={selectedDay}
                onChange={(e) => {
                  setSelectedDay(e.target.value);
                  setActivePage(1);
                }}
              >
                <option value="latest">
                  {availableDays[0]
                    ? formatCompactBanglaDate(availableDays[0][0])
                    : "আজকের সংখ্যা"}
                </option>
                {availableDays.map(([day, count]) => (
                  <option key={day} value={day}>
                    {formatCompactBanglaDate(day)} ({toBnDigits(count)})
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setViewAll((v) => !v)}
              className={`tpt-epaper-grid-toggle ${viewAll ? "is-active" : ""}`}
              title={viewAll ? "এক পাতা দেখুন" : "সব পাতা একসাথে দেখুন"}
              aria-label={viewAll ? "এক পাতা দেখুন" : "সব পাতা একসাথে দেখুন"}
            >
              <Layers size={17} />
            </button>
          </div>

          <div className="tpt-epaper-actions hidden md:flex">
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
              <span>{readerMode ? "ব্রডশিট" : "রিডার ভিউ"}</span>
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

        {/* Row 2: Crisp Numbered Page Strip (< ১ ২ ৩ ৪ ... >) */}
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

        {/* Desktop Split Workspace (Left Broadsheet ~42% + Right Full Article Reader ~58%) */}
        {pages.length > 0 && (
          <div className={viewAll ? "tpt-epaper-grid-layout" : "tpt-epaper-split-layout"}>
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
                      <ChevronLeft size={20} />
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
                      <ChevronRight size={20} />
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
                        selectedStoryId={selectedStory?.id}
                        onSelectStory={handleSelectStory}
                      />
                    ) : (
                      <InsidePageSheet
                        page={page}
                        editionLabel={editionLabel}
                        totalPages={pages.length}
                        selectedStoryId={selectedStory?.id}
                        onSelectStory={handleSelectStory}
                      />
                    )}
                  </ScaledBroadsheet>
                ))}
              </div>
            </div>

            {!viewAll && (
              <aside
                className="tpt-epaper-detail-aside hidden lg:block"
                aria-label="নির্বাচিত সংবাদের বিস্তারিত"
              >
                <EpaperStoryPanel
                  story={selectedStory}
                  loading={loadingStoryId === selectedStory?.id}
                  error={errorStoryId === selectedStory?.id}
                  stories={pageStories}
                  page={currentPage}
                  editionLabel={editionLabel}
                  onSelectStory={handleSelectStory}
                  onExpand={() => setModalOpen(true)}
                />
              </aside>
            )}
          </div>
        )}

        {/* Fullscreen Expand Modal (Desktop) & "বিস্তারিত" Story Modal (Mobile/Tablet) */}
        {modalOpen && selectedStory && (
          <div
            className="tpt-epaper-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={selectedStory.title}
            onClick={(e) => {
              if (e.target === e.currentTarget) setModalOpen(false);
            }}
          >
            <div className="tpt-epaper-modal-dialog">
              <EpaperStoryPanel
                story={selectedStory}
                loading={loadingStoryId === selectedStory?.id}
                error={errorStoryId === selectedStory?.id}
                stories={pageStories}
                page={currentPage}
                editionLabel={editionLabel}
                onSelectStory={handleSelectStory}
                onClose={() => setModalOpen(false)}
                isModal
              />
            </div>
          </div>
        )}

        {/* Bottom "সকল পাতা" Bright-Blue Banner + Miniature Newspaper Strip */}
        {pages.length > 0 && (
          <section
            id="epaper-all-pages"
            className="tpt-epaper-allpages tpt-print-hide"
            aria-label="সকল পাতা"
          >
            <div className="tpt-epaper-allpages-banner">
              <span>সকল পাতা</span>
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
