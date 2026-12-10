import Link from "@/components/common/Link";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FilePlus2,
  FileText,
  Clock,
  FolderTree,
  ShieldCheck,
  Megaphone,
  BarChart3,
  Users,
  LogOut,
  Menu,
  X,
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  XCircle,
  UserCircle2,
  Lock,
  BadgeCheck,
} from "lucide-react";
import { FacebookIcon } from "@/components/common/SocialIcons.jsx";
import { useAdminAuth } from "@/lib/admin-auth.jsx";
import { clearTokens, isEditorRole, isOwnerRole } from "@/lib/api-client.js";

export function getRoleLabel(role) {
  switch (String(role).toUpperCase()) {
    case "OWNER":
    case "ADMIN":
    case "SUPERADMIN":
      return "মালিক (Owner)";
    case "EIC":
      return "প্রধান সম্পাদক";
    case "EDITOR":
      return "সম্পাদক";
    case "REPORTER":
    case "JOURNALIST":
      return "নিজস্ব প্রতিবেদক";
    case "READER":
      return "পাঠক";
    default:
      return role || "প্রতিনিধি";
  }
}

export function getDisplayName(user) {
  const full = [user?.first_name, user?.last_name].filter(Boolean).join(" ").trim();
  if (full) return full;
  if (user?.name) return user.name;
  if (user?.email) return user.email.split("@")[0];
  return "ব্যবহারকারী";
}

function getInitials(name) {
  const parts = String(name || "U").trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

function AdminShell({ children }) {
  const { user, loading, logout } = useAdminAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/admin/login");
    }
  }, [loading, user, navigate]);

  if (loading || !user) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#F2F4F7] text-sm text-[#525B66] font-sans">
        লোড হচ্ছে…
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    clearTokens();
    navigate("/admin/login");
  };

  const isEditor = isEditorRole(user.role);
  const isOwner = isOwnerRole(user.role);
  const displayName = getDisplayName(user);
  const roleLabel = getRoleLabel(user.role);
  const currentFull = `${pathname}${search}`;

  const sections = [
    {
      title: null,
      items: [
        { href: "/admin/dashboard", label: "ড্যাশবোর্ড", icon: LayoutDashboard, exact: true },
      ],
    },
    {
      title: "যোগাযোগ",
      items: [
        { href: "/admin/desk-chat", label: "ডেস্ক চ্যাট", icon: MessageSquare, exact: true },
      ],
    },
    {
      title: "সংবাদ",
      items: [
        { href: "/admin/articles/new", label: "সংবাদ লিখুন", icon: FilePlus2, exact: true },
        { href: "/admin/articles?status=PUBLISHED", label: "প্রকাশিত সংবাদ", icon: CheckCircle2, exact: true },
        { href: "/admin/articles?status=PENDING", label: "অপেক্ষমাণ লেখা", icon: Clock, exact: true },
        { href: "/admin/articles?status=REJECTED", label: "সংশোধনের জন্য ফেরত", icon: XCircle, exact: true },
        { href: "/admin/articles", label: "সব পোস্ট", icon: FileText, exact: true },
      ],
    },
    ...(isEditor
      ? [
          {
            title: "নিউজরুম ব্যবস্থাপনা",
            items: [
              { href: "/admin/articles/pending", label: "অনুমোদনের আবেদন", icon: Clock, exact: true },
              { href: "/admin/categories", label: "ক্যাটাগরি", icon: FolderTree },
              { href: "/admin/editorial-board", label: "সম্পাদনা পরিষদ", icon: ShieldCheck },
              { href: "/admin/facebook", label: "ফেসবুক অটো-পোস্ট", icon: FacebookIcon },
              { href: "/admin/ads", label: "বিজ্ঞাপন", icon: Megaphone },
              { href: "/admin/analytics", label: "অ্যানালিটিক্স", icon: BarChart3 },
              ...(isOwner
                ? [{ href: "/admin/users", label: "ব্যবহারকারী ও রোল", icon: Users }]
                : []),
            ],
          },
        ]
      : []),
    {
      title: "অ্যাকাউন্ট",
      items: [
        { href: "/admin/profile", label: "ব্যক্তিগত তথ্য", icon: UserCircle2, exact: true },
        { href: "/admin/security", label: "অ্যাকাউন্ট সিকিউরিটি", icon: Lock, exact: true },
      ],
    },
  ];

  const isItemActive = (item) => {
    if (item.href.includes("?")) return currentFull === item.href;
    if (item.exact) return pathname === item.href && !search;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <div className="min-h-screen flex bg-[#F4F6F9] font-sans text-[#20242A]">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-[#0D1E33]/50 backdrop-blur-[1px] z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-[#E2E6EC] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-5 py-4 border-b border-[#E2E6EC] flex items-center justify-between">
          <Link href="/admin/dashboard" className="flex items-center gap-2 group min-w-0">
            <img
              src="/images/the-press-time-logo.png"
              alt="THE PRESS TIME"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            className="lg:hidden p-1.5 rounded-md text-[#525B66] hover:bg-[#F2F4F7]"
            onClick={() => setMobileOpen(false)}
            aria-label="মেনু বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {sections.map((section, sIdx) => (
            <div key={section.title || sIdx}>
              {section.title && (
                <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  {section.title}
                </p>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                        active
                          ? "bg-[#FCEEEF] text-[#C92332] font-bold shadow-[inset_3px_0_0_#C92332]"
                          : "text-[#334155] hover:bg-[#F2F4F7] hover:text-[#142C49] font-medium"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? "text-[#C92332]" : "text-[#64748B]"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-[#E2E6EC] bg-[#FAFBFC] space-y-2">
          <Link
            href="/"
            target="_blank"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#142C49] bg-white border border-[#DCE2EA] rounded-lg hover:bg-[#F2F4F7] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            মূল সাইট দেখুন
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#C92332] bg-white border border-[#F5C6CB] rounded-lg hover:bg-[#FCEEEF] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            লগ আউট
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Top Bar (Desktop + Mobile) */}
        <header className="bg-white border-b border-[#E2E6EC] px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E2E6EC] text-[#142C49] hover:bg-[#F2F4F7]"
              aria-label="মেনু খুলুন"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-base text-[#142C49] truncate">
              ড্যাশবোর্ড
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/admin/press-card"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#C92332] hover:bg-[#A81B28] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
            >
              <BadgeCheck className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">প্রতিনিধি পরিচয়পত্র</span>
              <span className="sm:hidden">পরিচয়পত্র</span>
            </Link>

            <Link
              href="/admin/profile"
              className="flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-full hover:bg-[#F2F4F7] transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-[#142C49] text-white font-bold text-xs grid place-items-center shrink-0 ring-2 ring-[#E2E6EC]">
                {getInitials(displayName)}
              </div>
              <div className="hidden md:block text-left leading-tight">
                <p className="text-xs font-bold text-[#142C49] max-w-[140px] truncate">
                  {displayName}
                </p>
                <p className="text-[11px] text-[#525B66]">{roleLabel}</p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}

export function PageHeader({ title, description, children }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#E2E6EC] pb-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#142C49]">{title}</h1>
        {description && <p className="text-sm text-[#525B66] mt-1">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  );
}
