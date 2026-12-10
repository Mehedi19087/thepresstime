import PageMetadata from "@/components/common/PageMetadata";
import Link from "@/components/common/Link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { useNews } from "@/components/news/NewsProvider";
import EditorialStory from "@/components/news/EditorialStory";
import NewsState from "@/components/news/NewsState";

export default function English() {
  const { articles, articlesLoading } = useNews();
  const englishArticles = articles.filter((a) =>
    /[A-Za-z]{4,}/.test(a.title || "")
  );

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
            <h1>THE PRESS TIME — English Edition</h1>
          </div>
          <Link
            href="/"
            className="text-sm font-bold text-[#C92332] hover:underline"
          >
            বাংলা সংস্করণ →
          </Link>
        </div>

        {articlesLoading ? (
          <NewsState loading />
        ) : englishArticles.length > 0 ? (
          <div className="journal-card-grid">
            {englishArticles.slice(0, 12).map((a) => (
              <EditorialStory key={a.id} story={a} />
            ))}
          </div>
        ) : (
          <div className="journal-print" style={{ margin: "20px 0" }}>
            <h2>English Newsroom Edition</h2>
            <p>
              Independent News • In-depth Analysis • Global Perspective. English
              articles published in the newsroom will automatically appear here.
            </p>
            <Link href="/">Read the latest Bangla Edition →</Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
