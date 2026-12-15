import { useEffect, useState, useRef } from "react";
import Link from "@/components/common/Link";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Calendar,
  ChevronDown,
  Globe,
  Home,
  Menu,
  Moon,
  Newspaper,
  Search,
  Sun,
  X,
} from "lucide-react";
import {
  FacebookIcon,
  TwitterIcon,
  YoutubeIcon,
} from "./SocialIcons";
import { useNews } from "@/components/news/NewsProvider";
import { Brand } from "./NewsElements";
import BreakingTicker from "./BreakingTicker";
import { navigationItems } from "@/lib/navigation";
import {
  ensureGoogleTranslateIfNeeded,
  isEnglishActive,
  switchSiteLanguage,
} from "@/lib/translate";

const DEFAULT_VISIBLE_NAV_ITEMS = 9;

export default function Header({ english = false }) {
  const { categories, articles, dateLabel, bengaliDateLabel } = useNews();
  const navItems = navigationItems(categories);
  const [visibleCount, setVisibleCount] = useState(
    Math.min(DEFAULT_VISIBLE_NAV_ITEMS, navItems.length)
  );
  const visibleNavItems = navItems.slice(0, visibleCount);
  const moreNavItems = navItems.slice(visibleCount);
  const [panel, setPanel] = useState(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [englishMode, setEnglishMode] = useState(() => english || isEnglishActive());
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const closeRef = useRef(null);
  const moreRef = useRef(null);
  const navMainRef = useRef(null);
  const measureRef = useRef(null);

  useEffect(() => {
    const computeVisible = () => {
      const container = navMainRef.current;
      const measure = measureRef.current;
      if (!container || !measure) return;

      const totalWidth = container.clientWidth;
      if (totalWidth <= 0) return;

      const homeWidth = 46;
      const moreButtonReserve = 88;
      const gap = 2;
      const itemEls = Array.from(measure.children);
      if (itemEls.length === 0) return;

      const widths = itemEls.map((el) => Math.ceil(el.getBoundingClientRect().width));
      const allItemsWidth =
        homeWidth + widths.reduce((sum, w) => sum + w + gap, 0);

      if (allItemsWidth <= totalWidth) {
        setVisibleCount(navItems.length);
        return;
      }

      const budget = Math.max(0, totalWidth - homeWidth - moreButtonReserve);
      let used = 0;
      let count = 0;
      for (const w of widths) {
        if (used + w + gap > budget) break;
        used += w + gap;
        count += 1;
      }
      setVisibleCount(Math.max(1, count));
    };

    computeVisible();
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(computeVisible)
        : null;
    if (observer && navMainRef.current) {
      observer.observe(navMainRef.current);
    }
    window.addEventListener("resize", computeVisible);
    if (document.fonts?.ready) {
      document.fonts.ready.then(computeVisible).catch(() => {});
    }
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", computeVisible);
    };
  }, [navItems.length]);

  const isNavItemActive = (item) =>
    pathname === item.href ||
    (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
  const isMoreActive = moreNavItems.some(isNavItemActive);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [moreOpen]);

  useEffect(() => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    setDarkMode(isDark);
  }, []);

  useEffect(() => {
    const active = ensureGoogleTranslateIfNeeded();
    setEnglishMode(english || active);
    const onLangChange = () => setEnglishMode(isEnglishActive());
    window.addEventListener("tpt:lang-change", onLangChange);
    return () => window.removeEventListener("tpt:lang-change", onLangChange);
  }, [english, pathname]);

  function toggleTheme() {
    const next = !darkMode;
    setDarkMode(next);
    const theme = next ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("tpt-theme", theme);
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }

  useEffect(() => {
    if (!panel) return;
    const previous = document.activeElement;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const keys = (e) => {
      if (e.key === "Escape") setPanel(null);
      if (e.key === "Tab") {
        const els = [
          ...document.querySelectorAll(
            ".header-panel button,.header-panel a,.header-panel input"
          ),
        ].filter((el) => el.offsetParent !== null);
        const first = els[0];
        const last = els.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", keys);
    return () => {
      document.body.style.overflow = original;
      document.removeEventListener("keydown", keys);
      previous?.focus();
    };
  }, [panel]);

  const results = query.trim()
    ? articles
        .filter((n) =>
          `${n.title} ${n.subtitle || ""}`
            .toLowerCase()
            .includes(query.toLowerCase())
        )
        .slice(0, 5)
    : [];

  function submit(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setPanel(null);
    navigate(`/archive?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <>
      <header className="tpt-site-header">
        {/* Section 2: Top Utility Bar — Edition Tagline & Bangla / English Language Switch */}
        <div className="tpt-utility-bar">
          <div className="site-width tpt-utility-inner">
            <div className="tpt-utility-left">
              <span className="inline-flex items-center gap-1.5 text-white font-semibold">
                <Globe size={13} className="text-[#C92332]" />
                <span>সময়ের সংবাদ</span>
              </span>
              <span className="tpt-utility-tagline">
                Independent News • In-depth Analysis • Global Perspective
              </span>
            </div>

            <div className="tpt-utility-right">
              <div className="tpt-lang-switch notranslate" role="group" aria-label="ভাষা নির্বাচন">
                <button
                  type="button"
                  onClick={() => switchSiteLanguage("bn")}
                  className={`tpt-lang-pill ${!englishMode ? "is-active" : ""}`}
                >
                  বাংলা
                </button>
                <button
                  type="button"
                  onClick={() => switchSiteLanguage("en")}
                  className={`tpt-lang-pill ${englishMode ? "is-active" : ""}`}
                >
                  English
                </button>
              </div>
              <Link
                href="/newstoday"
                className="hidden sm:inline-block text-slate-300 hover:text-white font-medium"
              >
                আজকের সংবাদ
              </Link>
              <Link
                href="/tube"
                className="hidden sm:inline-block text-slate-300 hover:text-white font-medium"
              >
                ভিডিও
              </Link>
            </div>
          </div>
        </div>

        {/* Section 1: Masthead — Date Left, Centered Brand Logo, Action Circles Right */}
        <div className="tpt-masthead">
          <div className="site-width tpt-masthead-inner">
            <div className="tpt-masthead-date">
              {dateLabel && (
                <span className="tpt-date-gregorian">{dateLabel}</span>
              )}
              {bengaliDateLabel && (
                <span className="tpt-date-bengali">{bengaliDateLabel}</span>
              )}
            </div>

            <div className="tpt-masthead-brand notranslate">
              <Brand english={englishMode} />
              <span className="tpt-brand-subline">
                দ্য প্রেস টাইম • সময়ের সংবাদ
              </span>
            </div>

            <div className="tpt-masthead-socials">
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                className="tpt-circle-btn"
                aria-label="The Press Time Facebook"
                title="Facebook"
              >
                <FacebookIcon size={15} />
              </a>
              <a
                href="https://twitter.com/"
                target="_blank"
                rel="noreferrer"
                className="tpt-circle-btn"
                aria-label="The Press Time X"
                title="X (Twitter)"
              >
                <TwitterIcon size={15} />
              </a>
              <a
                href="https://www.youtube.com/"
                target="_blank"
                rel="noreferrer"
                className="tpt-circle-btn"
                aria-label="The Press Time YouTube"
                title="YouTube"
              >
                <YoutubeIcon size={15} />
              </a>
              <Link
                href="/archive-calendar"
                className="tpt-circle-btn"
                aria-label="আর্কাইভ ক্যালেন্ডার"
                title="আর্কাইভ ক্যালেন্ডার"
              >
                <Calendar size={16} />
              </Link>
            </div>
          </div>
        </div>

        {/* Section 3: Sticky Primary Navigation — Navy Blue #142C49 + Crimson Red #C92332 */}
        <nav className="tpt-nav-bar" aria-label="প্রধান নেভিগেশন">
          <div className="site-width tpt-nav-inner">
            <div className="tpt-nav-main" ref={navMainRef}>
              <div className="tpt-nav-measure" ref={measureRef} aria-hidden="true">
                {navItems.map((item) => (
                  <span key={item.href} className="tpt-nav-link">
                    {item.label}
                  </span>
                ))}
              </div>
              <div className="tpt-nav-scroll">
                <Link
                  href="/"
                  className={`tpt-nav-home ${pathname === "/" ? "is-active" : ""}`}
                  aria-label="প্রথম পাতা"
                  title="প্রথম পাতা"
                >
                  <Home size={19} className="shrink-0" />
                </Link>

                {visibleNavItems.map((item) => {
                  const active = isNavItemActive(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`tpt-nav-link ${active ? "is-active" : ""}`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              {moreNavItems.length > 0 && (
                <div className="tpt-nav-more" ref={moreRef}>
                  <button
                    type="button"
                    className={`tpt-nav-link tpt-nav-more-btn ${moreOpen || isMoreActive ? "is-active" : ""}`}
                    onClick={() => setMoreOpen((prev) => !prev)}
                    aria-expanded={moreOpen}
                    aria-haspopup="menu"
                  >
                    <span>আরও</span>
                    <ChevronDown
                      size={16}
                      className={`tpt-nav-more-chevron ${moreOpen ? "is-open" : ""}`}
                    />
                  </button>

                  {moreOpen && (
                    <div className="tpt-nav-dropdown" role="menu" aria-label="আরও বিভাগ">
                      {moreNavItems.map((item) => {
                        const active = isNavItemActive(item);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            role="menuitem"
                            onClick={() => setMoreOpen(false)}
                            className={`tpt-nav-dropdown-item ${active ? "is-active" : ""}`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="tpt-nav-actions">
              <Link
                href="/print"
                className={`tpt-epaper-nav ${pathname === "/print" ? "is-active" : ""}`}
                title="ই-পেপার (E-Paper)"
              >
                <Newspaper size={15} className="shrink-0" />
                <span>ই-পেপার</span>
              </Link>

              <button
                type="button"
                className="tpt-nav-icon-btn"
                onClick={toggleTheme}
                aria-label={darkMode ? "লাইট মোড চালু করুন" : "ডার্ক মোড চালু করুন"}
                title={darkMode ? "লাইট মোড" : "ডার্ক মোড"}
                aria-pressed={darkMode}
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              <button
                type="button"
                className="tpt-nav-icon-btn"
                onClick={() => setPanel("search")}
                aria-label="সংবাদ খুঁজুন"
                title="সংবাদ খুঁজুন"
              >
                <Search size={18} />
              </button>

              <button
                type="button"
                className="tpt-nav-icon-btn"
                onClick={() => setPanel("menu")}
                aria-label="মেনু খুলুন"
                title="সব বিভাগ"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
        </nav>

        {/* Section 4: Breaking News Ticker */}
        <BreakingTicker />
      </header>

      {/* Slide-over Menu / Search Drawer */}
      {panel && (
        <div
          className="tpt-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPanel(null);
          }}
        >
          <div
            className="header-panel tpt-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={panel === "search" ? "সংবাদ খুঁজুন" : "সব বিভাগ"}
          >
            <div className="tpt-drawer-head">
              <div className="flex items-center gap-2.5">
                <span className="inline-grid place-items-center w-7 h-7 rounded bg-[#C92332] text-white font-serif font-black text-xs">
                  TPT
                </span>
                <strong>{panel === "search" ? "সংবাদ খুঁজুন" : "THE PRESS TIME"}</strong>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setPanel(null)}
                className="tpt-drawer-close"
                aria-label="বন্ধ করুন"
              >
                <X size={20} />
              </button>
            </div>

            <div className="tpt-drawer-body">
              <form onSubmit={submit} className="tpt-drawer-search">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="শিরোনাম বা বিষয় লিখুন..."
                  autoFocus={panel === "search"}
                />
                <button type="submit">খুঁজুন</button>
              </form>

              {results.length > 0 && (
                <div className="tpt-drawer-results">
                  <p className="tpt-drawer-label">দ্রুত ফলাফল</p>
                  {results.map((r) => (
                    <Link
                      key={r.id}
                      href={`/news/${r.id}`}
                      onClick={() => setPanel(null)}
                      className="tpt-drawer-result-item"
                    >
                      <span>{r.title}</span>
                    </Link>
                  ))}
                </div>
              )}

              {panel === "menu" && (
                <>
                  <p className="tpt-drawer-label">সংবাদ বিভাগ</p>
                  <div className="tpt-drawer-grid">
                    <Link
                      href="/"
                      onClick={() => setPanel(null)}
                      className="tpt-drawer-link"
                    >
                      প্রথম পাতা
                    </Link>
                    {navItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setPanel(null)}
                        className="tpt-drawer-link"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>

                  <p className="tpt-drawer-label mt-6">মাল্টিমিডিয়া ও সংস্করণ</p>
                  <div className="tpt-drawer-grid">
                    <Link href="/print" onClick={() => setPanel(null)} className="tpt-drawer-link">
                      ই-পেপার (E-Paper)
                    </Link>
                    <Link href="/en" onClick={() => setPanel(null)} className="tpt-drawer-link">
                      English Edition
                    </Link>
                    <Link href="/photostory" onClick={() => setPanel(null)} className="tpt-drawer-link">
                      ছবিতে সংবাদ
                    </Link>
                    <Link href="/tube" onClick={() => setPanel(null)} className="tpt-drawer-link">
                      ভিডিও সংবাদ
                    </Link>
                    <Link href="/archive-calendar" onClick={() => setPanel(null)} className="tpt-drawer-link">
                      আর্কাইভ ক্যালেন্ডার
                    </Link>
                    <Link href="/archive" onClick={() => setPanel(null)} className="tpt-drawer-link">
                      সব সংবাদ
                    </Link>
                    <Link href="/editorial-policy" onClick={() => setPanel(null)} className="tpt-drawer-link">
                      সম্পাদকীয় নীতিমালা
                    </Link>
                    <Link href="/about" onClick={() => setPanel(null)} className="tpt-drawer-link">
                      আমাদের সম্পর্কে
                    </Link>
                    <Link href="/admin/login" onClick={() => setPanel(null)} className="tpt-drawer-link">
                      নিউজরুম লগইন
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
