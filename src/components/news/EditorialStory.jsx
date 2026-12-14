import Link from "@/components/common/Link";
import NewsImage from "./NewsImage";
import { prefetchArticle } from "@/lib/news";

const imageWidths = { horizontal: 320, card: 640, feature: 960, lead: 960 };

export default function EditorialStory({
  story,
  variant = "card",
  summary = false,
  priority = false,
  imageWidth = imageWidths[variant],
}) {
  if (!story) return null;
  const warm = () => prefetchArticle(story.id);
  return (
    <article className={`journal-story journal-story-${variant}`}>
      <Link
        href={`/news/${encodeURIComponent(story.id)}`}
        className="journal-story-link"
        onMouseEnter={warm}
        onFocus={warm}
      >
        {story.image && (
          <div className="journal-image">
            <NewsImage
              src={story.image}
              maxWidth={imageWidth}
              alt={story.title}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
            />
          </div>
        )}
        <div className="journal-copy">
          <span className="journal-kicker">{story.categoryLabel}</span>
          <h3>{story.title}</h3>
          {summary && story.subtitle && <p>{story.subtitle}</p>}
          <time dateTime={story.publishedISO}>{story.publishedAt}</time>
        </div>
      </Link>
    </article>
  );
}
