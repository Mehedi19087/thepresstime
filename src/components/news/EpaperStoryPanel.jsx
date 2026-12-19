import { useEffect, useState } from "react";
import Link from "@/components/common/Link";
import NewsImage from "@/components/news/NewsImage";
import {
  FacebookIcon,
  TwitterIcon,
  WhatsAppIcon,
} from "@/components/common/SocialIcons";
import { toBnDigits } from "@/lib/epaper";
import {
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Link2,
  List,
  Maximize2,
  Newspaper,
  Printer,
  Type,
  User,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

const FONT_MIN = 14;
const FONT_MAX = 22;
const CLIP_ZOOM_MIN = 85;
const CLIP_ZOOM_MAX = 150;

export default function EpaperStoryPanel({
  story,
  loading = false,
  error = false,
  stories = [],
  page,
  editionLabel,
  onSelectStory,
  onExpand,
  onClose,
  isModal = false,
}) {
  const [viewMode, setViewMode] = useState("text"); // "text" | "clip"
  const [fontSize, setFontSize] = useState(16);
  const [clipZoom, setClipZoom] = useState(100);
  const [showDirectory, setShowDirectory] = useState(false);
  const [copied, setCopied] = useState(false);

  const storyIndex = story
    ? stories.findIndex((item) => item?.id === story.id)
    : -1;
  const prevStory = storyIndex > 0 ? stories[storyIndex - 1] : null;
  const nextStory =
    storyIndex >= 0 && storyIndex < stories.length - 1
      ? stories[storyIndex + 1]
      : null;

  useEffect(() => {
    setShowDirectory(false);
  }, [story?.id]);

  const shareUrl =
    typeof window !== "undefined" && story?.id
      ? `${window.location.origin}/news/${encodeURIComponent(story.id)}`
      : "";
  const shareTitle = story?.title || "";

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(shareTitle);

  const bodyParagraphs = Array.isArray(story?.content)
    ? story.content.filter((p) => String(p || "").trim())
    : [];
  const hasFullBody = Boolean(story?.contentHtml) || bodyParagraphs.length > 0;
  const wordCount = bodyParagraphs.join(" ").trim().split(/\s+/).filter(Boolean).length;
  const readMinutes = wordCount > 0 ? Math.max(1, Math.ceil(wordCount / 180)) : 0;

  const summaryPoints = story?.aiSummary
    ? story.aiSummary
        .split(/(?<=[।!?])\s+|\n+/)
        .map((p) => p.replace(/^[•\-\s]+/, "").trim())
        .filter(Boolean)
        .slice(0, 4)
    : [];

  function handleCopy() {
    if (!shareUrl || !navigator?.clipboard?.writeText) return;
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {});
  }

  function handlePrintStory() {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    document.body.setAttribute("data-epaper-print-story", "true");
    const cleanup = () => {
      document.body.removeAttribute("data-epaper-print-story");
    };
    window.addEventListener("afterprint", cleanup, { once: true });
    window.print();
    window.setTimeout(cleanup, 1200);
  }

  if (!story) {
    return (
      <div className="tpt-epaper-panel-empty">
        <Newspaper size={34} className="text-slate-400" />
        <strong>সংবাদ নির্বাচন করুন</strong>
        <p>
          বিস্তারিত পড়তে বাম পাশের পত্রিকার যেকোনো সংবাদের ওপর ক্লিক করুন।
        </p>
      </div>
    );
  }

  return (
    <div className={`tpt-epaper-reader-panel ${isModal ? "is-modal" : ""}`}>
      {/* Kaler Kantho-Inspired Reader Toolbar (zero overlap with headline) */}
      <div className="tpt-epaper-reader-toolbar tpt-print-hide">
        <div className="tpt-epaper-toolbar-group">
          <button
            type="button"
            className={`tpt-epaper-tool-btn ${showDirectory ? "is-active" : ""}`}
            onClick={() => setShowDirectory((v) => !v)}
            title="এই পাতার সব সংবাদ"
            aria-label="এই পাতার সব সংবাদ"
            aria-pressed={showDirectory}
          >
            <List size={15} />
            <span className="hidden sm:inline">তালিকা</span>
          </button>

          <button
            type="button"
            className="tpt-epaper-tool-btn"
            onClick={() => prevStory && onSelectStory?.(prevStory)}
            disabled={!prevStory}
            title="আগের সংবাদ"
            aria-label="আগের সংবাদ"
          >
            <ChevronLeft size={15} />
          </button>

          <span className="tpt-epaper-story-counter">
            {storyIndex >= 0
              ? `${toBnDigits(storyIndex + 1)}/${toBnDigits(stories.length)}`
              : ""}
          </span>

          <button
            type="button"
            className="tpt-epaper-tool-btn"
            onClick={() => nextStory && onSelectStory?.(nextStory)}
            disabled={!nextStory}
            title="পরের সংবাদ"
            aria-label="পরের সংবাদ"
          >
            <ChevronRight size={15} />
          </button>
        </div>

        <div className="tpt-epaper-toolbar-group">
          <div className="tpt-epaper-mode-switch" role="group" aria-label="পড়ার ধরন">
            <button
              type="button"
              className={`tpt-epaper-tool-btn ${viewMode === "text" ? "is-active" : ""}`}
              onClick={() => setViewMode("text")}
              title="সম্পূর্ণ লেখা (Text View)"
              aria-label="সম্পূর্ণ লেখা"
              aria-pressed={viewMode === "text"}
            >
              <Type size={15} />
            </button>
            <button
              type="button"
              className={`tpt-epaper-tool-btn ${viewMode === "clip" ? "is-active" : ""}`}
              onClick={() => setViewMode("clip")}
              title="প্রিন্ট ক্লিপিং ভিউ"
              aria-label="প্রিন্ট ক্লিপিং ভিউ"
              aria-pressed={viewMode === "clip"}
            >
              <Newspaper size={15} />
            </button>
          </div>

          {viewMode === "text" ? (
            <div className="tpt-epaper-size-ctrl" role="group" aria-label="ফন্টের আকার">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(FONT_MIN, s - 1))}
                disabled={fontSize <= FONT_MIN}
                title="লেখা ছোট করুন"
                aria-label="লেখা ছোট করুন"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(FONT_MAX, s + 1))}
                disabled={fontSize >= FONT_MAX}
                title="লেখা বড় করুন"
                aria-label="লেখা বড় করুন"
              >
                A+
              </button>
            </div>
          ) : (
            <div className="tpt-epaper-size-ctrl" role="group" aria-label="ক্লিপিং জুম">
              <button
                type="button"
                onClick={() => setClipZoom((z) => Math.max(CLIP_ZOOM_MIN, z - 15))}
                disabled={clipZoom <= CLIP_ZOOM_MIN}
                title="ছোট করুন"
                aria-label="ছোট করুন"
              >
                <ZoomOut size={14} />
              </button>
              <button
                type="button"
                onClick={() => setClipZoom((z) => Math.min(CLIP_ZOOM_MAX, z + 15))}
                disabled={clipZoom >= CLIP_ZOOM_MAX}
                title="বড় করুন"
                aria-label="বড় করুন"
              >
                <ZoomIn size={14} />
              </button>
            </div>
          )}

          <button
            type="button"
            className="tpt-epaper-tool-btn"
            onClick={handlePrintStory}
            title="এই সংবাদটি প্রিন্ট করুন"
            aria-label="এই সংবাদটি প্রিন্ট করুন"
          >
            <Printer size={15} />
          </button>

          {!isModal && onExpand && (
            <button
              type="button"
              className="tpt-epaper-tool-btn hidden lg:inline-grid"
              onClick={onExpand}
              title="বড় পর্দায় দেখুন"
              aria-label="বড় পর্দায় দেখুন"
            >
              <Maximize2 size={14} />
            </button>
          )}

          {shareUrl && (
            <div className="tpt-epaper-share-row hidden sm:flex">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="tpt-epaper-share-btn is-fb"
                title="Facebook-এ শেয়ার"
                aria-label="Facebook-এ শেয়ার"
              >
                <FacebookIcon size={13} />
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="tpt-epaper-share-btn is-x"
                title="X-এ শেয়ার"
                aria-label="X-এ শেয়ার"
              >
                <TwitterIcon size={12} />
              </a>
              <a
                href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="tpt-epaper-share-btn is-wa"
                title="WhatsApp-এ শেয়ার"
                aria-label="WhatsApp-এ শেয়ার"
              >
                <WhatsAppIcon size={13} />
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="tpt-epaper-share-btn"
                title={copied ? "কপি হয়েছে" : "লিংক কপি করুন"}
                aria-label="লিংক কপি করুন"
              >
                {copied ? <Check size={13} /> : <Link2 size={13} />}
              </button>
            </div>
          )}

          {isModal && onClose && (
            <button
              type="button"
              className="tpt-epaper-tool-btn is-close"
              onClick={onClose}
              title="বন্ধ করুন"
              aria-label="বন্ধ করুন"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Body: Directory OR Full Uncut Story */}
      <div className="tpt-epaper-reader-scroll">
        {showDirectory ? (
          <div className="tpt-epaper-directory">
            <div className="tpt-epaper-directory-head">
              <strong>
                {page?.title || "এই পাতা"} — সকল সংবাদ ({toBnDigits(stories.length)})
              </strong>
              <button
                type="button"
                onClick={() => setShowDirectory(false)}
                className="text-xs font-bold text-[#1976D2] hover:underline bg-transparent border-0 cursor-pointer"
              >
                পাঠে ফিরুন
              </button>
            </div>
            <div className="tpt-epaper-directory-list">
              {stories.map((item, idx) => {
                const active = item.id === story.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectStory?.(item);
                      setShowDirectory(false);
                    }}
                    className={`tpt-epaper-dir-item ${active ? "is-active" : ""}`}
                  >
                    <span className="tpt-epaper-dir-num">{toBnDigits(idx + 1)}</span>
                    {item.image && (
                      <NewsImage
                        src={item.image}
                        maxWidth={140}
                        alt=""
                        loading="lazy"
                        className="tpt-epaper-dir-thumb"
                      />
                    )}
                    <div className="tpt-epaper-dir-copy">
                      {item.categoryLabel && (
                        <small>{item.categoryLabel}</small>
                      )}
                      <strong>{item.title}</strong>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : viewMode === "clip" ? (
          <div className="tpt-epaper-clip-stage">
            <div
              className="tpt-epaper-clip-card"
              style={{
                fontSize: `${Math.round(12 * (clipZoom / 100))}px`,
                width: `${Math.min(100, Math.max(85, clipZoom))}%`,
              }}
            >
              <div className="tpt-epaper-clip-mast">
                <img
                  src="/images/the-press-time-logo.png"
                  alt="THE PRESS TIME"
                />
                <div>
                  <span>
                    {editionLabel}
                    {page?.number ? ` • পৃষ্ঠা ${toBnDigits(page.number)}` : ""}
                  </span>
                </div>
              </div>

              {story.categoryLabel && (
                <span className="tpt-epaper-clip-kicker">{story.categoryLabel}</span>
              )}
              <h2 className="tpt-epaper-clip-title">{story.title}</h2>
              {story.subtitle && (
                <p className="tpt-epaper-clip-sub">{story.subtitle}</p>
              )}
              <div className="tpt-epaper-clip-meta">
                <span>{story.author}</span>
                {story.publishedAt && <span>• {story.publishedAt}</span>}
              </div>

              {story.image && (
                <figure className="tpt-epaper-clip-photo">
                  <NewsImage
                    src={story.image}
                    maxWidth={820}
                    alt={story.title}
                    loading="eager"
                  />
                  {(story.caption || story.photoCredit) && (
                    <figcaption>
                      {story.caption}
                      {story.photoCredit ? ` · ছবি: ${story.photoCredit}` : ""}
                    </figcaption>
                  )}
                </figure>
              )}

              {loading && !hasFullBody && (
                <p className="tpt-epaper-loading-note">সম্পূর্ণ সংবাদ লোড হচ্ছে…</p>
              )}

              {story.contentHtml ? (
                <div
                  className="tpt-epaper-clip-body prose"
                  dangerouslySetInnerHTML={{ __html: story.contentHtml }}
                />
              ) : bodyParagraphs.length > 0 ? (
                <div className="tpt-epaper-clip-body">
                  {bodyParagraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              ) : (
                <p className="tpt-epaper-clip-body">
                  {story.excerpt || story.subtitle || "সম্পূর্ণ সংবাদ এখনো পাওয়া যায়নি।"}
                </p>
              )}
            </div>
          </div>
        ) : (
          <article className="tpt-epaper-detail-article">
            <div className="tpt-epaper-detail-topmeta">
              {story.categoryLabel && (
                <span className="tpt-epaper-detail-kicker">
                  {story.categoryLabel}
                </span>
              )}
              {page?.number && (
                <span className="tpt-epaper-detail-pagebadge">
                  পৃষ্ঠা {toBnDigits(page.number)}
                </span>
              )}
              <Link
                href={`/news/${story.id}`}
                className="tpt-epaper-open-link tpt-print-hide"
                title="আলাদা পেজে খুলুন"
              >
                <ExternalLink size={13} />
                <span>পূর্ণ পেজ</span>
              </Link>
            </div>

            <h2 className="tpt-epaper-detail-title">{story.title}</h2>
            {story.subtitle && (
              <p className="tpt-epaper-detail-sub">{story.subtitle}</p>
            )}

            <div className="tpt-epaper-detail-byline">
              <span>
                <User size={13} />
                <strong>{story.author}</strong>
              </span>
              {story.publishedAt && (
                <span>
                  <Calendar size={13} />
                  {story.publishedAt}
                </span>
              )}
              {story.publishedTime && (
                <span>
                  <Clock size={13} />
                  {story.publishedTime}
                </span>
              )}
              {readMinutes > 0 && (
                <span>
                  <BookOpen size={13} />
                  {toBnDigits(readMinutes)} মিনিট পাঠ
                </span>
              )}
            </div>

            {story.image && (
              <figure className="tpt-epaper-detail-photo">
                <NewsImage
                  src={story.image}
                  maxWidth={880}
                  alt={story.title}
                  loading="eager"
                />
                {(story.caption || story.photoCredit) && (
                  <figcaption>
                    {story.caption}
                    {story.photoCredit ? ` · ছবি: ${story.photoCredit}` : ""}
                  </figcaption>
                )}
              </figure>
            )}

            {summaryPoints.length > 0 && (
              <div className="tpt-epaper-detail-summary">
                <strong>সংবাদটি এক নজরে</strong>
                <ul>
                  {summaryPoints.map((pt, idx) => (
                    <li key={idx}>{pt}</li>
                  ))}
                </ul>
              </div>
            )}

            {loading && !hasFullBody && (
              <div className="tpt-epaper-loading-note">
                সম্পূর্ণ সংবাদ লোড হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন…
              </div>
            )}

            {error && !hasFullBody && (
              <div className="tpt-epaper-loading-note is-error">
                সম্পূর্ণ সংবাদ লোড করা যায়নি। নিচে সংক্ষিপ্ত অংশ দেখানো হলো।
              </div>
            )}

            <div
              className="tpt-epaper-detail-body prose"
              style={{ fontSize: `${fontSize}px` }}
            >
              {story.contentHtml ? (
                <div dangerouslySetInnerHTML={{ __html: story.contentHtml }} />
              ) : bodyParagraphs.length > 0 ? (
                bodyParagraphs.map((p, i) => <p key={i}>{p}</p>)
              ) : (
                <p>{story.excerpt || story.subtitle || ""}</p>
              )}
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
