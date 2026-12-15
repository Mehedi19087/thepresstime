import { useEffect, useState } from "react";
import Link from "@/components/common/Link";
import { decodeSegment } from "@/lib/news-format";
import { getArticleMetadata } from "@/lib/article-metadata";
import { FEATURED_IMAGE_SIZE } from "@/lib/news-config";
import { isEnglishActive, switchSiteLanguage } from "@/lib/translate";
import { useLoaderData } from "react-router-dom";
import PageMetadata from "@/components/common/PageMetadata";
import { useNews } from "@/components/news/NewsProvider";
import NotFound from "../../not-found";
import { BookOpen, Calendar, Clock, Eye, Globe, ShieldAlert, User } from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ArticleTools from "@/components/ArticleTools";
import { getArticle } from "@/lib/news";
import ArticleReader from "@/components/news/ArticleReader";
import NewsState from "@/components/news/NewsState";
import PublicAd from "@/components/news/PublicAd";
import NewsSidebar from "@/components/news/NewsSidebar";
import EditorialStory from "@/components/news/EditorialStory";
import VideoPlayer from "@/components/news/VideoPlayer";

const LONGFORM_SLUGS = new Set(["investigative", "human-rights", "climate-environment", "special-report"]);

export async function loadArticle({ params, request }) {
  const id = decodeSegment(params.id);
  return { id, ...(await getArticle(id, request.signal)) };
}

export default function Article() {
  const { id, article, error, notFound: missing } = useLoaderData();
  const { articles, categories } = useNews();
  const [englishMode, setEnglishMode] = useState(() => isEnglishActive());

  useEffect(() => {
    const sync = () => setEnglishMode(isEnglishActive());
    window.addEventListener("tpt:lang-change", sync);
    return () => window.removeEventListener("tpt:lang-change", sync);
  }, []);

  const metadata = article ? (
    <PageMetadata {...getArticleMetadata(article, id)} />
  ) : (
    <PageMetadata title="সংবাদ পাওয়া যায়নি | THE PRESS TIME" />
  );
  if (missing) return <>{metadata}<NotFound /></>;
  if (error || !article) {
    return (
      <>
        {metadata}
        <Header />
        <main className="site-width">
          <NewsState error />
        </main>
        <Footer />
      </>
    );
  }

  const related = articles
    .filter((a) => a.id !== id && a.category === article.category)
    .slice(0, 3);
  const minutes = Math.max(
    1,
    Math.ceil(article.content.join(" ").split(/\s+/).length / 180)
  );
  const isLongform = LONGFORM_SLUGS.has(article.category);

  return (
    <>
      {metadata}
      <Header />
      <PublicAd slot="BANNER_TOP" />
      <main className="site-width journal-article">
        <nav className="journal-breadcrumb" aria-label="পাতার অবস্থান">
          <Link href="/">প্রচ্ছদ</Link>
          <span>›</span>
          <Link href={`/category/${article.category}`}>{article.categoryLabel}</Link>
          <span>›</span>
          <span>সংবাদ</span>
        </nav>

        <div className="journal-article-layout">
          <article className="journal-article-main">
            <div className="tpt-print-header notranslate" aria-hidden="true">
              <strong>THE PRESS TIME — দ্য প্রেস টাইম</strong>
              <span>সময়ের সংবাদ • Independent News • thepresstime.com</span>
            </div>

            <header className="journal-article-heading">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    className="journal-article-category"
                    href={`/category/${article.category}`}
                  >
                    {article.categoryLabel}
                  </Link>
                  {isLongform && (
                    <span className="tpt-longform-badge">
                      <ShieldAlert size={13} />
                      <span>বিশেষ ও অনুসন্ধানী প্রতিবেদন</span>
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => switchSiteLanguage(englishMode ? "bn" : "en")}
                  className="tpt-article-translate-btn tpt-print-hide notranslate"
                >
                  <Globe size={14} />
                  <span>{englishMode ? "বাংলায় পড়ুন" : "Read in English"}</span>
                </button>
              </div>

              <h1>{article.title}</h1>
              {article.subtitle && (
                <p className="journal-article-subtitle">{article.subtitle}</p>
              )}

              <div className="journal-byline">
                <div className="journal-author">
                  <span className="journal-author-icon">
                    <User size={20} />
                  </span>
                  <div>
                    <strong>{article.author}</strong>
                    <div>
                      <span>
                        <Calendar size={13} />
                        প্রকাশ: {article.publishedAt}
                      </span>
                      {article.publishedTime && (
                        <span>
                          <Clock size={13} />
                          {article.publishedTime}
                        </span>
                      )}
                      <span className="tpt-print-hide">
                        <BookOpen size={13} />
                        {minutes.toLocaleString("bn-BD")} মিনিট পাঠ
                      </span>
                      {typeof article.views === "number" && (
                        <span className="tpt-print-hide">
                          <Eye size={13} />
                          {article.views.toLocaleString("bn-BD")} বার পঠিত
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <ArticleTools id={id} title={article.title} />
              </div>
            </header>

            {article.image && (
              <figure className="journal-article-photo">
                <img
                  src={article.image}
                  alt={article.title}
                  {...FEATURED_IMAGE_SIZE}
                  fetchPriority="high"
                />
                {(article.caption || article.photoCredit) && (
                  <figcaption>
                    {article.caption}
                    {article.photoCredit && ` · ছবি: ${article.photoCredit}`}
                  </figcaption>
                )}
              </figure>
            )}

            {article.videoUrl && (
              <VideoPlayer
                key={article.videoUrl}
                url={article.videoUrl}
                title={article.title}
                poster={article.image}
              />
            )}

            <ArticleReader
              key={id}
              id={id}
              audioUrl={article.audioUrl}
              audioStatus={article.audioStatus}
              audioDelayed={article.audioDelayed}
              summary={article.aiSummary}
            />

            {article.contentHtml ? (
              <div
                className="journal-article-body prose"
                dangerouslySetInnerHTML={{ __html: article.contentHtml }}
              />
            ) : (
              <div className="journal-article-body prose">
                {article.content.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}

            {/* Editorial Source, Edition Link & Correction Policy Notice */}
            <aside className="tpt-article-source-box" aria-label="সূত্র ও সম্পাদকীয় তথ্য">
              <div>
                <strong>প্রতিবেদক ও সূত্র:</strong> {article.author} • THE PRESS TIME নিউজরুম
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <Link href="/correction-policy" className="text-[#C92332] hover:underline font-semibold">
                  সংশোধন ও আপডেট নীতিমালা দেখুন →
                </Link>
                <Link href="/en" className="inline-flex items-center gap-1 text-[#142C49] hover:underline font-semibold">
                  <Globe size={12} />
                  <span>English Edition</span>
                </Link>
              </div>
            </aside>

            <PublicAd slot="IN_ARTICLE" />

            <div className="journal-article-tags">
              <span>সম্পর্কিত বিষয়</span>
              <Link href={`/category/${article.category}`}>
                {article.categoryLabel}
              </Link>
              {article.districts.map((d) => (
                <Link
                  key={d.slug}
                  href={`/category/${article.category}?district=${encodeURIComponent(d.slug)}`}
                >
                  {d.name}
                </Link>
              ))}
            </div>

            {related.length > 0 && (
              <section className="journal-section journal-related-section">
                <div className="journal-section-heading">
                  <h2>আরও পড়ুন</h2>
                  <Link href={`/category/${article.category}`}>সব খবর →</Link>
                </div>
                <div className="journal-card-grid">
                  {related.map((a) => (
                    <EditorialStory key={a.id} story={a} />
                  ))}
                </div>
              </section>
            )}
          </article>

          <NewsSidebar
            articles={articles.filter((a) => a.id !== id)}
            categories={categories}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
