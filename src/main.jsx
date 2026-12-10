import { createRoot } from "react-dom/client";
import { createBrowserRouter, Outlet, RouterProvider, ScrollRestoration } from "react-router-dom";
import PublicLayout from "./app/layout";
import Home from "./app/page";
import Archive from "./app/archive/page";
import Search from "./app/search/page";
import Today from "./app/newstoday/page";
import ArchiveCalendar from "./app/archive-calendar/page";
import PhotoPage from "./app/photostory/page";
import VideoPage from "./app/tube/page";
import Videos from "./app/videos/page";
import English from "./app/en/page";
import PrintEdition from "./app/print/page";
import Info from "./app/[section]/page";
import Article, { loadArticle } from "./app/news/[id]/page";
import ArticleAlias from "./app/article/[id]/page";
import Category, { loadCategory } from "./app/category/[slug]/page";
import NotFound from "./app/not-found";
import "./app/globals.css";
import "./app/news.css";

function Shell() {
  return <><Outlet /><ScrollRestoration /></>;
}

function Loading() {
  return <main className="site-width empty-state" role="status">লোড হচ্ছে…</main>;
}

const lazyPage = (load) => async () => ({ Component: (await load()).default });

const router = createBrowserRouter([{
  Component: Shell,
  HydrateFallback: Loading,
  children: [
    {
      Component: PublicLayout,
      children: [
        { index: true, Component: Home },
        { path: "news/:id", loader: loadArticle, Component: Article },
        { path: "article/:id", loader: loadArticle, Component: ArticleAlias },
        { path: "category/:slug", loader: loadCategory, Component: Category },
        { path: "archive", Component: Archive },
        { path: "search", Component: Search },
        { path: "newstoday", Component: Today },
        { path: "archive-calendar", Component: ArchiveCalendar },
        { path: "photostory", Component: PhotoPage },
        { path: "tube", Component: VideoPage },
        { path: "videos", Component: Videos },
        { path: "en", Component: English },
        { path: "print", Component: PrintEdition },
        { path: ":section", Component: Info },
        { path: "*", Component: NotFound },
        { path: "admin/*", Component: NotFound },
      ],
    },
    {
      path: "admin",
      lazy: lazyPage(() => import("./app/admin/layout")),
      children: [
        { index: true, lazy: lazyPage(() => import("./app/admin/page")) },
        { path: "login", lazy: lazyPage(() => import("./app/admin/login/page")) },
        { path: "signup", lazy: lazyPage(() => import("./app/admin/signup/page")) },
        { path: "verify-otp", lazy: lazyPage(() => import("./app/admin/verify-otp/page")) },
        { path: "dashboard", lazy: lazyPage(() => import("./app/admin/dashboard/page")) },
        { path: "articles", lazy: lazyPage(() => import("./app/admin/articles/page")) },
        { path: "articles/new", lazy: lazyPage(() => import("./app/admin/articles/new/page")) },
        { path: "articles/pending", lazy: lazyPage(() => import("./app/admin/articles/pending/page")) },
        { path: "articles/:slug/edit", lazy: lazyPage(() => import("./app/admin/articles/[slug]/edit/page")) },
        { path: "categories", lazy: lazyPage(() => import("./app/admin/categories/page")) },
        { path: "users", lazy: lazyPage(() => import("./app/admin/users/page")) },
        { path: "editorial-board", lazy: lazyPage(() => import("./app/admin/editorial-board/page")) },
        { path: "ads", lazy: lazyPage(() => import("./app/admin/ads/page")) },
        { path: "facebook", lazy: lazyPage(() => import("./app/admin/facebook/page")) },
        { path: "analytics", lazy: lazyPage(() => import("./app/admin/analytics/page")) },
        { path: "analytics/articles", lazy: lazyPage(() => import("./app/admin/analytics/articles/page")) },
        { path: "analytics/categories", lazy: lazyPage(() => import("./app/admin/analytics/categories/page")) },
        { path: "analytics/referrers", lazy: lazyPage(() => import("./app/admin/analytics/referrers/page")) },
        { path: "analytics/reporters", lazy: lazyPage(() => import("./app/admin/analytics/reporters/page")) },
        { path: "press-card", lazy: lazyPage(() => import("./app/admin/press-card/page")) },
        { path: "desk-chat", lazy: lazyPage(() => import("./app/admin/desk-chat/page")) },
        { path: "profile", lazy: lazyPage(() => import("./app/admin/profile/page")) },
        { path: "security", lazy: lazyPage(() => import("./app/admin/security/page")) },
      ],
    },
  ],
}]);

createRoot(document.getElementById("root")).render(<RouterProvider router={router} />);
