import Link from "@/components/common/Link";
import { ShieldCheck, Globe } from "lucide-react";
import { useNews } from "@/components/news/NewsProvider";
import { Brand } from "./NewsElements";
import { categoryHref } from "@/lib/navigation";
import { DEFAULT_EDITORIAL_BOARD } from "@/lib/news";
import {
  FacebookIcon,
  YoutubeIcon,
  TwitterIcon,
} from "./SocialIcons";

export default function Footer() {
  const { categories, editorialBoard } = useNews();
  const members =
    editorialBoard && editorialBoard.length > 0
      ? editorialBoard
      : DEFAULT_EDITORIAL_BOARD;

  return (
    <footer className="tpt-footer">
      {/* Editorial Board Band */}
      <div className="tpt-footer-leadership">
        <div className="site-width">
          <div className="tpt-footer-leadership-head">
            <ShieldCheck size={20} className="text-[#C92332] shrink-0" />
            <span>সম্পাদনা পরিষদ — THE PRESS TIME (দ্য প্রেস টাইম)</span>
          </div>

          <div className="tpt-editorial-grid">
            {members.map((member) => (
              <div
                key={member.id || `${member.role}-${member.name}`}
                className={`tpt-editorial-card ${member.featured ? "is-featured" : ""}`}
              >
                <span className="tpt-editorial-role">{member.role}</span>
                <h3>{member.name}</h3>
                <p>{member.title}</p>
                {member.extra && <p className="tpt-editorial-extra">{member.extra}</p>}
                <p className="tpt-editorial-org">{member.org}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer Navigation, Legal Policies & Info */}
      <div className="tpt-footer-main">
        <div className="site-width">
          <div className="tpt-footer-top">
            <div className="tpt-footer-brand-box">
              <div className="tpt-footer-logo-wrap">
                <Brand imgClassName="h-11 w-auto object-contain" />
              </div>
              <p className="tpt-footer-desc">
                THE PRESS TIME (দ্য প্রেস টাইম — সময়ের সংবাদ) একটি স্বাধীন, নিরপেক্ষ ও
                আন্তর্জাতিক মানের ডিজিটাল সংবাদমাধ্যম। অনুসন্ধানী সাংবাদিকতা, মানবাধিকার,
                জলবায়ু ও বিশ্ব সংবাদের নির্ভরযোগ্য বিশ্লেষণই আমাদের অঙ্গীকার।
              </p>
              <div className="tpt-footer-edition-badge">
                <Globe size={15} className="text-[#C92332] shrink-0" />
                <span>Independent News • In-depth Analysis • Global Perspective</span>
              </div>
            </div>

            <div className="tpt-footer-categories-wrap">
              <h4>সংবাদ বিভাগসমূহ</h4>
              <nav className="tpt-footer-categories" aria-label="ফুটার বিভাগ">
                {categories.map((c) => (
                  <Link key={c.slug} href={categoryHref(c.slug)}>
                    {c.name}
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          <div className="tpt-footer-bottom">
            <nav className="tpt-footer-links" aria-label="নীতিমালা ও প্রয়োজনীয় লিংক">
              <Link href="/about">আমাদের সম্পর্কে</Link>
              <Link href="/contact">যোগাযোগ</Link>
              <Link href="/editorial-policy">সম্পাদকীয় নীতিমালা</Link>
              <Link href="/correction-policy">সংশোধন ও প্রত্যাহার নীতি</Link>
              <Link href="/privacy">গোপনীয়তা নীতি</Link>
              <Link href="/terms">ব্যবহারের শর্তাবলি</Link>
              <Link href="/copyright">কপিরাইট নীতি</Link>
              <Link href="/ad-disclosure">বিজ্ঞাপন নীতিমালা</Link>
              <Link href="/advertise">বিজ্ঞাপন দিন</Link>
              <Link href="/photostory">ছবিতে সংবাদ</Link>
              <Link href="/tube">ভিডিও সংবাদ</Link>
              <Link href="/print">ই-পেপার (E-Paper)</Link>
              <Link href="/en">English Edition</Link>
            </nav>

            <div className="tpt-footer-social">
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <FacebookIcon size={16} />
              </a>
              <a
                href="https://twitter.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
              >
                <TwitterIcon size={16} />
              </a>
              <a
                href="https://www.youtube.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
              >
                <YoutubeIcon size={17} />
              </a>
              <Link
                href="/en"
                aria-label="English Edition"
                title="English Edition"
              >
                <Globe size={16} />
              </Link>
            </div>
          </div>

          <div className="tpt-footer-copyright">
            <p>© ২০২৬ THE PRESS TIME (দ্য প্রেস টাইম)। সর্বস্বত্ব সংরক্ষিত।</p>
            <p className="tpt-footer-sub">সময়ের সংবাদ • International Digital News Media • বাংলা ও English</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
