import { useEffect, useRef, useState } from "react";
import Link from "@/components/common/Link";
import { Camera, Mail, PlayCircle } from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { AdSlot } from "@/components/common/NewsElements";
import { useNews } from "@/components/news/NewsProvider";
import EditorialStory from "@/components/news/EditorialStory";
import NewsSidebar from "@/components/news/NewsSidebar";
import NewsState from "@/components/news/NewsState";
import { isHomeCategory } from "@/lib/navigation";

const INITIAL_VISIBLE_SECTIONS = 2;
const SECTION_BATCH_SIZE = 2;

function HomeSkeleton() {
  return (
    <div className="tpt-home-skeleton" aria-busy="true" aria-label="সংবাদ লোড হচ্ছে">
      <div className="tpt-skel-front">
        <div className="tpt-skel-lead">
          <div className="tpt-skel-box tpt-skel-hero-img" />
          <div className="tpt-skel-line is-short" />
          <div className="tpt-skel-line is-title" />
          <div className="tpt-skel-line" />
        </div>
        <div className="tpt-skel-grid">
          {Array.from({ length: 4 }, (_, idx) => (
            <div key={idx} className="tpt-skel-card">
              <div className="tpt-skel-box tpt-skel-card-img" />
              <div className="tpt-skel-line is-short" />
              <div className="tpt-skel-line" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { articles, categories, articlesLoading, error } = useNews();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [visibleSectionCount, setVisibleSectionCount] = useState(INITIAL_VISIBLE_SECTIONS);
  const sentinelRef = useRef(null);

  const homeCategories = categories
    .filter((c) => isHomeCategory(c.slug))
    .map((category) => ({
      category,
      stories: articles.filter((a) => a.category === category.slug).slice(0, 5),
    }))
    .filter(({ stories }) => stories.length > 0);

  // Progressive scroll reveal with 600px look-ahead so readers never wait
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || visibleSectionCount >= homeCategories.length) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisibleSectionCount(homeCategories.length);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleSectionCount((count) =>
            Math.min(homeCategories.length, count + SECTION_BATCH_SIZE)
          );
        }
      },
      { rootMargin: "600px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visibleSectionCount, homeCategories.length]);

  const visibleCategories = homeCategories.slice(0, visibleSectionCount);
  const hasMoreSections = visibleSectionCount < homeCategories.length;

  const lead = articles.find((a) => a.image) || articles[0];
  const rest = articles.filter((a) => a.id !== lead?.id);
  const useCompactMiddle = rest.length > 0 && rest.length <= 4;
  const gridStories = useCompactMiddle ? [] : rest.slice(0, 6);
  const leadFollowups = useCompactMiddle ? [] : rest.slice(6, 8);

  function handleSubscribe(e) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  }

  return (
    <>
      <Header />
      <AdSlot />
      <main className="site-width journal-home">
        <h1 className="sr-only">
          THE PRESS TIME — দ্য প্রেস টাইম | সময়ের সংবাদ — Independent News, In-depth Analysis &amp; Global Perspective
        </h1>

        {error && !articles.length && <NewsState error />}
        {articlesLoading && !articles.length && <HomeSkeleton />}
        {!articlesLoading && !error && !articles.length && (
          <NewsState
            title="THE PRESS TIME — দ্য প্রেস টাইম (সময়ের সংবাদ)"
            description="নিউজরুমে সংবাদ যুক্ত ও প্রকাশিত হলে এখানে প্রধান ও সর্বশেষ আন্তর্জাতিক এবং জাতীয় সংবাদ দেখতে পাবেন।"
          />
        )}

        {/* Sections 5 & 6: Lead Story + Top Stories + Progressive Category Bands + Sidebar */}
        <div className="journal-home-layout">
          <div>
            {articles.length > 0 && (
              <div className="journal-front">
                <div className="journal-front-lead">
                  <EditorialStory story={lead} variant="lead" summary priority />
                  {leadFollowups.map((a) => (
                    <EditorialStory key={a.id} story={a} variant="horizontal" />
                  ))}
                </div>
                {useCompactMiddle ? (
                  <div className="journal-front-stack">
                    {rest.map((a) => (
                      <EditorialStory key={a.id} story={a} variant="horizontal" />
                    ))}
                  </div>
                ) : gridStories.length > 0 ? (
                  <div className="journal-front-grid">
                    {gridStories.map((a) => (
                      <EditorialStory key={a.id} story={a} />
                    ))}
                  </div>
                ) : null}
              </div>
            )}

            {/* Progressive Category Bands (mount 600px ahead of scroll) */}
            {visibleCategories.map(({ category, stories }) => (
              <section
                key={category.slug}
                id={`section-${category.slug}`}
                className="journal-section"
                data-category={category.slug}
              >
                <div className="journal-section-heading">
                  <h2>
                    <Link href={`/category/${category.slug}`}>
                      {category.name} <span>›</span>
                    </Link>
                  </h2>
                  <Link href={`/category/${category.slug}`}>
                    সব খবর <span>→</span>
                  </Link>
                </div>
                <div
                  className={`journal-section-grid${
                    stories.length === 1
                      ? " journal-section-single"
                      : stories.length === 2
                      ? " journal-section-pair"
                      : ""
                  }`}
                >
                  <EditorialStory story={stories[0]} variant="feature" summary />
                  {stories.length > 1 && (
                    <div className="journal-section-rest">
                      {stories.slice(1).map((a) => (
                        <EditorialStory
                          key={a.id}
                          story={a}
                          variant="horizontal"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </section>
            ))}

            {hasMoreSections && (
              <div
                ref={sentinelRef}
                className="tpt-scroll-sentinel"
                aria-hidden="true"
              />
            )}
          </div>
          {articles.length > 0 && <NewsSidebar articles={articles} categories={categories} />}
        </div>

        {/* Sections 14 & 16: Video News Studio & Photo Stories Highlights */}
        <section className="tpt-media-strip" aria-label="ভিডিও সংবাদ ও ছবিতে সংবাদ">
          <Link href="/tube" className="tpt-media-card is-crimson">
            <div>
              <span className="tpt-media-card-eyebrow">Digital Studio • Video News</span>
              <h3>ভিডিও সংবাদ ও বুলেটিন</h3>
              <p>
                আন্তর্জাতিক ও বাংলাদেশ বুলেটিন, মানবাধিকার প্রতিবেদন, জলবায়ু ডকুমেন্টারি ও বিশেষ সাক্ষাৎকার।
              </p>
            </div>
            <div className="tpt-media-card-icon">
              <PlayCircle size={28} />
            </div>
          </Link>

          <Link href="/photostory" className="tpt-media-card">
            <div>
              <span className="tpt-media-card-eyebrow">Visual Journalism • Photo Stories</span>
              <h3>ছবিতে সংবাদ</h3>
              <p>
                দেশ-বিদেশের গুরুত্বপূর্ণ ঘটনা, অনুসন্ধানী ফটো ফিচার এবং সময়ের প্রামাণ্য স্থিরচিত্র।
              </p>
            </div>
            <div className="tpt-media-card-icon">
              <Camera size={28} />
            </div>
          </Link>
        </section>

        {/* Section 17: Newsletter Email Subscription */}
        <section className="tpt-newsletter-band" aria-label="নিউজলেটার সাবস্ক্রিপশন">
          <div className="tpt-newsletter-inner">
            <div>
              <span className="tpt-newsletter-eyebrow">
                <Mail size={14} />
                <span>Daily Briefing • ইমেইল নিউজলেটার</span>
              </span>
              <h3>দিনের সেরা সংবাদ ও গভীর বিশ্লেষণ সরাসরি আপনার ইনবক্সে</h3>
              <p>
                দ্য প্রেস টাইম-এর আন্তর্জাতিক, মানবাধিকার, জলবায়ু ও অনুসন্ধানী প্রতিবেদনের দৈনিক সংকলন পেতে সাবস্ক্রাইব করুন।
              </p>
            </div>

            <div>
              <form onSubmit={handleSubscribe} className="tpt-newsletter-form">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="আপনার ইমেইল ঠিকানা লিখুন..."
                  aria-label="ইমেইল ঠিকানা"
                />
                <button type="submit">সাবস্ক্রাইব</button>
              </form>
              {subscribed && (
                <p className="tpt-newsletter-status" role="status">
                  ধন্যবাদ! দ্য প্রেস টাইম-এর দৈনিক ব্রিফিংয়ে আপনার ইমেইল যুক্ত হয়েছে।
                </p>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
