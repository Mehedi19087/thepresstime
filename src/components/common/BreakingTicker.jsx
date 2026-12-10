import Link from "@/components/common/Link";
import { Zap } from "lucide-react";
import { useNews } from "@/components/news/NewsProvider";

const FALLBACK_TICKER_ITEMS = [
  {
    id: "welcome-1",
    title: "THE PRESS TIME (দ্য প্রেস টাইম — সময়ের সংবাদ) — স্বাধীন সংবাদ, গভীর বিশ্লেষণ ও আন্তর্জাতিক দৃষ্টিভঙ্গি",
    href: "/newstoday",
  },
  {
    id: "welcome-2",
    title: "বাংলাদেশ, আন্তর্জাতিক, মানবাধিকার, জলবায়ু ও অনুসন্ধানী প্রতিবেদনের সর্বশেষ আপডেট",
    href: "/archive",
  },
  {
    id: "welcome-3",
    title: "ভিডিও সংবাদ ও ডিজিটাল স্টুডিও — বিশেষ বুলেটিন ও ডকুমেন্টারি দেখুন",
    href: "/tube",
  },
];

export default function BreakingTicker() {
  const { articles } = useNews();

  const items =
    articles.length > 0
      ? articles.slice(0, 8).map((a) => ({
          id: a.id,
          title: a.title,
          href: `/news/${a.id}`,
        }))
      : FALLBACK_TICKER_ITEMS;

  return (
    <div className="tpt-ticker-wrap" role="region" aria-label="জরুরি সংবাদ">
      <div className="site-width">
        <div className="tpt-ticker-box">
          <div className="tpt-ticker-badge">
            <Zap size={14} fill="currentColor" className="shrink-0" />
            <span>ব্রেকিং নিউজ</span>
          </div>

          <div className="tpt-ticker-viewport">
            <div className="tpt-ticker-track">
              {[...items, ...items].map((item, idx) => (
                <Link
                  key={`${item.id}-${idx}`}
                  href={item.href}
                  className="tpt-ticker-item"
                  aria-hidden={idx >= items.length ? "true" : undefined}
                  tabIndex={idx >= items.length ? -1 : undefined}
                >
                  <span className="tpt-ticker-dot" aria-hidden="true" />
                  <span>{item.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
