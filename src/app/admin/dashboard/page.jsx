import Link from "@/components/common/Link";
import { useEffect, useState } from "react";
import {
  AdminLayout,
  getDisplayName,
  getRoleLabel,
} from "@/components/admin/AdminLayout.jsx";
import {
  analyticsApi,
  articlesApi,
  isEditorRole,
} from "@/lib/api-client.js";
import { useAdminAuth } from "@/lib/admin-auth.jsx";
import { newsDateLabels } from "@/lib/news-format.js";
import {
  FilePlus2,
  FileText,
  Clock,
  Eye,
  Megaphone,
  FolderTree,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Calendar,
  MapPin,
  Mail,
} from "lucide-react";
import { FacebookIcon } from "@/components/common/SocialIcons.jsx";

function StatActionCard({ href, count, label, icon: Icon, iconBg, iconColor, loading }) {
  return (
    <Link
      href={href}
      className="group relative bg-white rounded-2xl border border-[#E2E6EC] p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 hover:border-[#CBD5E1] transition-all flex items-center gap-5 overflow-hidden"
    >
      {/* Signature Crimson Left Accent Pill */}
      <span
        aria-hidden="true"
        className="w-1.5 self-stretch rounded-full bg-[#C92332] shrink-0"
      />
      <div
        className={`w-14 h-14 rounded-xl ${iconBg} ${iconColor} grid place-items-center shrink-0 group-hover:scale-105 transition-transform`}
      >
        <Icon className="w-7 h-7" />
      </div>
      <div className="min-w-0">
        {count !== undefined && (
          <p className="text-3xl font-extrabold text-[#142C49] leading-none mb-1.5 tabular-nums">
            {loading ? "…" : count.toLocaleString("bn-BD")}
          </p>
        )}
        <h3 className="text-lg font-bold text-[#20242A] group-hover:text-[#C92332] transition-colors leading-snug">
          {label}
        </h3>
      </div>
    </Link>
  );
}

export default function AdminDashboardPage() {
  const { user } = useAdminAuth();
  const [stats, setStats] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  const isEditor = isEditorRole(user?.role);
  const displayName = getDisplayName(user);
  const roleLabel = getRoleLabel(user?.role);
  const { dateLabel } = newsDateLabels();

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      articlesApi.editorList(),
      isEditor ? analyticsApi.overview() : Promise.resolve(null),
    ])
      .then(([articlesRes, statsRes]) => {
        if (!active) return;
        if (articlesRes.status === "fulfilled" && Array.isArray(articlesRes.value)) {
          setArticles(articlesRes.value);
        }
        if (statsRes.status === "fulfilled" && statsRes.value) {
          setStats(statsRes.value);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isEditor]);

  const totalWritten = articles.length;
  const publishedCount = articles.filter((a) => a.status === "PUBLISHED").length;
  const pendingCount = articles.filter((a) => a.status === "PENDING").length;
  const rejectedCount = articles.filter((a) => a.status === "REJECTED").length;

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <AdminLayout>
      {/* Welcome Banner Card */}
      <section className="bg-white rounded-2xl border border-[#E2E6EC] p-5 sm:p-6 mb-7 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#142C49] to-[#1E3E66] text-white font-serif font-extrabold text-xl grid place-items-center shrink-0 shadow-sm ring-4 ring-[#F2F4F7]">
            {initials || "TPT"}
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#C92332] leading-tight truncate">
              স্বাগতম, {displayName}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs sm:text-sm text-[#525B66]">
              <span className="font-semibold text-[#142C49]">{roleLabel}</span>
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-[#64748B]" />
                {user?.email}
              </span>
              {user?.area && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#64748B]" />
                  {user.area}
                </span>
              )}
              {dateLabel && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#64748B]" />
                  {dateLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        <Link
          href="/admin/articles/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#142C49] hover:bg-[#0D1E33] text-white text-sm font-bold shadow-xs transition-colors shrink-0"
        >
          <FilePlus2 className="w-4 h-4" />
          সংবাদ লিখুন
        </Link>
      </section>

      {/* 2x3 Friendly Journalist & Editorial Cards */}
      <section aria-label="সংবাদ সারাংশ" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        <StatActionCard
          href="/admin/articles"
          count={totalWritten}
          label="লিখেছেন"
          icon={FileText}
          iconBg="bg-[#EDF2F7]"
          iconColor="text-[#142C49]"
          loading={loading}
        />
        <StatActionCard
          href="/admin/articles?status=PUBLISHED"
          count={publishedCount}
          label="প্রকাশিত"
          icon={CheckCircle2}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          loading={loading}
        />
        <StatActionCard
          href="/admin/articles?status=PENDING"
          count={pendingCount}
          label="অপেক্ষমাণ"
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          loading={loading}
        />
        <StatActionCard
          href="/admin/articles?status=REJECTED"
          count={rejectedCount}
          label="সংশোধনের জন্য ফেরত"
          icon={XCircle}
          iconBg="bg-[#FCEEEF]"
          iconColor="text-[#C92332]"
          loading={loading}
        />
        <StatActionCard
          href="/admin/articles/new"
          label="নতুন সংবাদ"
          icon={FilePlus2}
          iconBg="bg-sky-50"
          iconColor="text-sky-700"
          loading={false}
        />
        <StatActionCard
          href="/admin/desk-chat"
          label="ডেস্ক চ্যাট"
          icon={MessageSquare}
          iconBg="bg-slate-100"
          iconColor="text-[#142C49]"
          loading={false}
        />
      </section>

      {/* Editor & Owner Management Overview */}
      {isEditor && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#142C49]">
              পোর্টাল ও নিউজরুম ব্যবস্থাপনা
            </h2>
            <Link
              href="/admin/analytics"
              className="text-xs font-bold text-[#C92332] hover:underline"
            >
              সম্পূর্ণ অ্যানালিটিক্স →
            </Link>
          </div>

          {/* Portal Metrics Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-[#E2E6EC] p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#525B66]">মোট সংবাদ ভিউ</p>
                <p className="text-2xl font-extrabold text-[#142C49] mt-0.5 tabular-nums">
                  {loading ? "…" : (stats?.total_views ?? 0).toLocaleString("bn-BD")}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#EDF2F7] text-[#142C49] grid place-items-center">
                <Eye className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#E2E6EC] p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#525B66]">অনুমোদনের অপেক্ষায়</p>
                <p className="text-2xl font-extrabold text-[#C92332] mt-0.5 tabular-nums">
                  {loading ? "…" : (stats?.pending_articles ?? pendingCount).toLocaleString("bn-BD")}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 grid place-items-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#E2E6EC] p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#525B66]">সক্রিয় বিজ্ঞাপন</p>
                <p className="text-2xl font-extrabold text-[#142C49] mt-0.5 tabular-nums">
                  {loading ? "…" : (stats?.active_ads ?? 0).toLocaleString("bn-BD")}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#FCEEEF] text-[#C92332] grid place-items-center">
                <Megaphone className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Quick Editorial Tools */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                href: "/admin/articles/pending",
                title: "অনুমোদনের আবেদন",
                desc: "জমা দেওয়া সংবাদ যাচাই করুন",
                icon: Clock,
              },
              {
                href: "/admin/categories",
                title: "ক্যাটাগরি",
                desc: "বিভাগ তৈরি ও ক্রম সাজান",
                icon: FolderTree,
              },
              {
                href: "/admin/facebook",
                title: "ফেসবুক অটো-পোস্ট",
                desc: "ফটোকার্ড ও পেজ শেয়ার",
                icon: FacebookIcon,
              },
              {
                href: "/admin/analytics",
                title: "পরিসংখ্যান",
                desc: "পাঠক ও রিপোর্টার রিপোর্ট",
                icon: BarChart3,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="bg-white rounded-xl border border-[#E2E6EC] p-4 hover:border-[#142C49] transition-colors flex items-center gap-3 group"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#F2F4F7] text-[#142C49] group-hover:bg-[#142C49] group-hover:text-white grid place-items-center shrink-0 transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#142C49] truncate">{item.title}</h3>
                    <p className="text-xs text-[#525B66] truncate">{item.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#C92332] shrink-0" />
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </AdminLayout>
  );
}
