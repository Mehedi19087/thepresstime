import { Outlet } from "react-router-dom";
import NewsProvider from "@/components/news/NewsProvider";

export default function PublicLayout() {
  return <NewsProvider><Outlet /></NewsProvider>;
}
