import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { cacheNewsRequest } from "@/lib/news-cache";
import { DEFAULT_EDITORIAL_BOARD, getArticles, getCategories, getEditorialBoard } from "@/lib/news";
import { newsDateLabels } from "@/lib/news-format";
import { DEFAULT_TPT_CATEGORIES } from "@/lib/navigation";

const NewsContext = createContext({ categories: [], articles: [], editorialBoard: [] });
const categoriesRequest = cacheNewsRequest(getCategories);
const articlesRequest = cacheNewsRequest(getArticles);
const boardRequest = cacheNewsRequest(getEditorialBoard);

function useNewsRequest(request, pathname, fallback) {
  const [state, setState] = useState(() => ({ value: request.read(), error: false }));

  useEffect(() => {
    let active = true;
    request.load().then(
      (value) => { if (active) setState({ value, error: false }); },
      () => { if (active) setState({ value: request.read(), error: true }); },
    );
    return () => { active = false; };
  }, [request, pathname]);

  return {
    value: state.value ?? fallback,
    loading: state.value === undefined && !state.error,
    error: state.error,
  };
}

export const useNews = () => useContext(NewsContext);

export default function NewsProvider({ children }) {
  const { pathname } = useLocation();
  const categories = useNewsRequest(categoriesRequest, pathname, DEFAULT_TPT_CATEGORIES);
  const articles = useNewsRequest(articlesRequest, pathname, []);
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
