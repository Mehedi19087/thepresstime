import { createRoot } from "react-dom/client";
import { createBrowserRouter, Outlet, RouterProvider, ScrollRestoration } from "react-router-dom";
import PublicLayout from "./app/layout";
import Home from "./app/page";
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
        {
          path: "news/:id",
          lazy: async () => {
            const mod = await import("./app/news/[id]/page");
            return { Component: mod.default, loader: mod.loadArticle };
          },
        },
        {
          path: "article/:id",
          lazy: async () => {
            const [aliasMod, articleMod] = await Promise.all([
              import("./app/article/[id]/page"),
              import("./app/news/[id]/page"),
            ]);
            return { Component: aliasMod.default, loader: articleMod.loadArticle };
          },
        },
        {
          path: "category/:slug",
          lazy: async () => {
            const mod = await import("./app/category/[slug]/page");
            return { Component: mod.default, loader: mod.loadCategory };
          },
        },
        { path: "archive", lazy: lazyPage(() => import("./app/archive/page")) },
        { path: "search", lazy: lazyPage(() => import("./app/search/page")) },
        { path: "newstoday", lazy: lazyPage(() => import("./app/newstoday/page")) },
        { path: "archive-calendar", lazy: lazyPage(() => import("./app/archive-calendar/page")) },
        { path: "photostory", lazy: lazyPage(() => import("./app/photostory/page")) },
        { path: "tube", lazy: lazyPage(() => import("./app/tube/page")) },
        { path: "videos", lazy: lazyPage(() => import("./app/videos/page")) },
        { path: "en", lazy: lazyPage(() => import("./app/en/page")) },
        { path: "print", lazy: lazyPage(() => import("./app/print/page")) },
        { path: ":section", lazy: lazyPage(() => import("./app/[section]/page")) },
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
