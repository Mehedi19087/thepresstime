import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { cacheNewsRequest } from "@/lib/news-cache";
import {
  DEFAULT_EDITORIAL_BOARD,
  getArticles,
  getCategories,
  getEditorialBoard,
  getHomepageArticles,
} from "@/lib/news";
import { newsDateLabels } from "@/lib/news-format";
import { DEFAULT_TPT_CATEGORIES } from "@/lib/navigation";

const NewsContext = createContext({ categories: [], articles: [], editorialBoard: [] });

function compactArticles(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 60).map((a) => ({
    id: a.id,
    apiId: a.apiId,
    title: a.title,
    category: a.category,
    categoryLabel: a.categoryLabel,
    image: a.image,
    subtitle: a.subtitle,
    content: Array.isArray(a.content) ? a.content.slice(0, 2) : [],
    aiSummary: a.aiSummary || "",
    videoUrl: a.videoUrl || "",
    photos: a.photos,
    publishedISO: a.publishedISO,
    publicationDate: a.publicationDate,
    publishedAt: a.publishedAt,
    publishedTime: a.publishedTime,
    author: a.author,
    districts: a.districts || [],
    isLive: a.isLive,
    views: a.views,
    caption: a.caption || "",
    photoCredit: a.photoCredit || "",
  }));
}

const categoriesRequest = cacheNewsRequest(getCategories, {
  storageKey: "tpt_cache_v1_categories",
  ttlMs: 60_000,
});
const homepageArticlesRequest = cacheNewsRequest(getHomepageArticles, {
  storageKey: "tpt_cache_v1_articles",
  ttlMs: 30_000,
  serialize: compactArticles,
});
const fullArticlesRequest = cacheNewsRequest(getArticles, {
  storageKey: "tpt_cache_v1_articles",
  ttlMs: 45_000,
  serialize: compactArticles,
});
const boardRequest = cacheNewsRequest(getEditorialBoard, {
  storageKey: "tpt_cache_v1_board",
  ttlMs: 120_000,
});

function useNewsRequest(request, pathname, fallback) {
  const [state, setState] = useState(() => ({ value: request.read(), error: false }));

  useEffect(() => {
    let active = true;
    request.load().then(
      (value) => {
        if (active) setState({ value, error: false });
      },
      () => {
        if (active) setState({ value: request.read(), error: true });
      }
    );
    return () => {
      active = false;
    };
  }, [request, pathname]);

  return {
    value: state.value ?? fallback,
    loading: state.value === undefined && !state.error,
    error: state.error,
  };
}

function useStagedArticles(pathname) {
  const [state, setState] = useState(() => {
    const initial = fullArticlesRequest.read() ?? homepageArticlesRequest.read();
    return { value: initial, error: false };
  });

  useEffect(() => {
    let active = true;
    let idleTimer = null;
    const isHome = pathname === "/";

    const loadFull = () =>
      fullArticlesRequest.load().then(
        (fullList) => {
          if (active && Array.isArray(fullList)) {
            setState({ value: fullList, error: false });
          }
        },
        () => {
          if (active) {
            setState((prev) => ({
              value: prev.value ?? fullArticlesRequest.read(),
              error: prev.value === undefined,
            }));
          }
        }
      );

    if (isHome) {
      // Stage 1: Fast 15 KB homepage payload for immediate paint
      homepageArticlesRequest
        .load()
        .then((fastList) => {
          if (!active) return;
          setState((prev) => {
            const existing = Array.isArray(prev.value) ? prev.value : [];
            // Never shrink an already-loaded fuller dataset unless fastList is newer/non-empty and existing is empty
            const next =
              existing.length > fastList.length && fastList.length > 0
                ? existing
                : fastList;
            return { value: next, error: false };
          });
        })
        .catch(() => {
          // Full load below will recover if ?homepage=1 fails
        })
        .finally(() => {
          if (!active) return;
          // Stage 2: Silently hydrate full article catalog when browser is idle
          if (typeof window !== "undefined" && typeof window.requestIdleCallback === "function") {
            idleTimer = window.requestIdleCallback(() => loadFull(), { timeout: 1200 });
          } else {
            idleTimer = setTimeout(() => loadFull(), 250);
          }
        });
    } else {
      loadFull();
    }

    return () => {
      active = false;
      if (idleTimer !== null) {
        if (typeof window !== "undefined" && typeof window.cancelIdleCallback === "function") {
          window.cancelIdleCallback(idleTimer);
        } else {
          clearTimeout(idleTimer);
        }
      }
    };
  }, [pathname]);

  return {
    value: state.value ?? [],
    loading: state.value === undefined && !state.error,
    error: state.error,
  };
}

export const useNews = () => useContext(NewsContext);

export default function NewsProvider({ children }) {
  const { pathname } = useLocation();
  const categories = useNewsRequest(categoriesRequest, pathname, DEFAULT_TPT_CATEGORIES);
  const articles = useStagedArticles(pathname);
  const board = useNewsRequest(boardRequest, pathname, DEFAULT_EDITORIAL_BOARD);
  const data = {
    categories: categories.value,
    articles: articles.value,
    editorialBoard: board.value,
    categoriesLoading: categories.loading,
    articlesLoading: articles.loading,
    error: categories.error || articles.error,
    ...newsDateLabels(),
  };
  return <NewsContext.Provider value={data}>{children}</NewsContext.Provider>;
}
