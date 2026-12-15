import { useEffect } from "react";
import PageMetadata from "@/components/common/PageMetadata";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { useNews } from "@/components/news/NewsProvider";
import EditorialStory from "@/components/news/EditorialStory";
import NewsState from "@/components/news/NewsState";
import { isEnglishActive, switchSiteLanguage } from "@/lib/translate";

export default function English() {
  const { articles, articlesLoading } = useNews();

  useEffect(() => {
    if (!isEnglishActive()) {
      switchSiteLanguage("en");
    }
  }, []);

  const nativeEnglish = articles.filter((a) => /[A-Za-z]{4,}/.test(a.title || ""));
  const otherStories = articles.filter((a) => !/[A-Za-z]{4,}/.test(a.title || ""));
  const displayArticles = [...nativeEnglish, ...otherStories].slice(0, 18);

  return (
    <>
      <PageMetadata
        title="English Edition | THE PRESS TIME"
        description="THE PRESS TIME English Edition — Independent News, In-depth Analysis & Global Perspective."
      />
      <Header english />
      <main className="site-width journal-category" lang="en">
        <div className="journal-page-heading">
          <div>
            <span>International Digital Media</span>
            <h1>
              <span className="notranslate">THE PRESS TIME</span> — English Edition
            </h1>
          </div>
          <button
            type="button"
            onClick={() => switchSiteLanguage("bn")}
            className="text-sm font-bold text-[#C92332] hover:underline bg-transparent border-0 cursor-pointer notranslate"
          >
            বাংলা সংস্করণ →
          </button>
        </div>

        {articlesLoading ? (
          <NewsState loading />
        ) : displayArticles.length > 0 ? (
          <div className="journal-card-grid">
            {displayArticles.map((a) => (
              <EditorialStory key={a.id} story={a} />
            ))}
          </div>
        ) : (
          <NewsState
            title="No published articles yet"
            description="Published articles from the newsroom will appear here automatically."
          />
        )}
      </main>
      <Footer />
    </>
  );
}
