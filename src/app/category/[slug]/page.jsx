import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { AdSlot } from "@/components/common/NewsElements";
import { Navigate, redirect, useLoaderData, useSearchParams } from "react-router-dom";
import PageMetadata from "@/components/common/PageMetadata";
import { useNews } from "@/components/news/NewsProvider";
import NotFound from "../../not-found";
import Link from "@/components/common/Link";
import { decodeSegment } from "@/lib/news-format";
import { getCategoryArticles } from "@/lib/news";
import { categoryHref } from "@/lib/navigation";
import EditorialStory from "@/components/news/EditorialStory";
import NewsSidebar from "@/components/news/NewsSidebar";
import NewsState from "@/components/news/NewsState";

export async function loadCategory({ params, request }) {
  const slug = decodeSegment(params.slug);
  const destination = categoryHref(slug);
  if (!destination.startsWith("/category/")) return redirect(destination);
  const district = new URL(request.url).searchParams.get("district") || "";
  const [categoryData, districtData] = await Promise.all([
    slug === "jela-songbad" ? getCategoryArticles(slug, "", request.signal) : null,
    district ? getCategoryArticles(slug, district, request.signal) : null,
  ]);
  return { slug, district, categoryData, districtData };
}

export default function CategoryPage() {
  const { slug, district, categoryData, districtData } = useLoaderData();
  const [query] = useSearchParams();
  const { articles, categories, articlesLoading, categoriesLoading, error } = useNews();
  const category = categories.find((c) => c.slug === slug);
  const aliases = {sport:"sports",glitz:categories.some((c)=>c.slug==="culture")?"culture":"entertainment",samagrabangladesh:categories.some((c)=>c.slug==="jela-songbad")?"jela-songbad":"country",national:"bangladesh"};
  if (!categoriesLoading && !category && categories.some((c) => c.slug === aliases[slug])) return <Navigate to={`/category/${aliases[slug]}`} replace />;
  const metadata = <PageMetadata title={`${category?.name || "বিভাগ"} | THE PRESS TIME`} />;
  if (!categoriesLoading && !category && !error) return <>{metadata}<NotFound /></>;
  const all = categoryData?.articles ?? articles.filter((a) => a.category === slug);
  const districts = [...new Map(all.flatMap((a)=>a.districts).map((d)=>[d.slug,d])).values()];
  const items = districtData?.articles ?? all;
  const loading = categoriesLoading || (!districtData && !categoryData && articlesLoading);
  const loadError = error || categoryData?.error || districtData?.error;
  const pageCount = Math.ceil(items.length/12);
  const page = Math.min(Math.max(1,Number(query.get("page"))||1),Math.max(1,pageCount));
  const feed = items.slice((page-1)*12,page*12);
  return <>{metadata}<Header/><AdSlot/><main className="site-width journal-category">
    <nav className="journal-breadcrumb" aria-label="পাতার অবস্থান"><Link href="/">প্রচ্ছদ</Link><span>›</span><span>{category?.name || "বিভাগ"}</span></nav>
    <div className="journal-page-heading"><div><span>বিভাগের সংবাদ</span><h1>{category?.name || "বিভাগ"}</h1></div>{!loading && <p>{items.length.toLocaleString("bn-BD")}টি সংবাদ</p>}</div>
    {districts.length>0 && <nav className="journal-filters" aria-label="জেলার সংবাদ"><Link aria-current={!district?"page":undefined} href={`/category/${slug}`}>সব জেলা</Link>{districts.map((d)=><Link key={d.slug} aria-current={district===d.slug?"page":undefined} href={`/category/${slug}?district=${encodeURIComponent(d.slug)}`}>{d.name}</Link>)}</nav>}
    {loading ? <NewsState loading/> : loadError ? <NewsState error/> : items.length ? <div className="journal-listing-layout"><div>
      {page===1 && <div className="journal-category-feature"><EditorialStory story={feed[0]} variant="lead" summary priority/><div>{feed.slice(1,3).map((a)=><EditorialStory key={a.id} story={a} variant="horizontal" imageWidth={640}/>)}</div></div>}
      <div className="journal-card-grid">{(page===1?feed.slice(3):feed).map((a)=><EditorialStory key={a.id} story={a}/>)}</div>
      {pageCount>1 && <nav className="journal-pagination" aria-label="সংবাদ পৃষ্ঠা">{Array.from({length:pageCount},(_,i)=><Link key={i} aria-current={page===i+1?"page":undefined} href={`/category/${slug}?${new URLSearchParams({...(district?{district}:{}),page:String(i+1)})}`}>{(i+1).toLocaleString("bn-BD")}</Link>)}</nav>}
    </div><NewsSidebar articles={articles} categories={categories}/></div> : <NewsState title="এই বিভাগে এখনো কোনো সংবাদ নেই"/>}
  </main><Footer/></>;
}
