import {
  AdminLayout,
  PageHeader,
  getDisplayName,
  getRoleLabel,
} from "@/components/admin/AdminLayout.jsx";
import { useAdminAuth } from "@/lib/admin-auth.jsx";
import { Button } from "@/components/admin/ui.jsx";
import { BadgeCheck, Mail, MapPin, Printer, ShieldCheck } from "lucide-react";

export default function PressCardPage() {
  const { user } = useAdminAuth();
  const displayName = getDisplayName(user);
  const roleLabel = getRoleLabel(user?.role);
  const idNumber =
    user?.press_id_number ||
    `TPT-2026-${String(user?.id || 1).padStart(4, "0")}`;
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <AdminLayout>
      <PageHeader
        title="প্রতিনিধি পরিচয়পত্র (Press ID Card)"
        description="THE PRESS TIME-এর অফিসিয়াল ডিজিটাল প্রেস কার্ড। প্রিন্ট বা পিডিএফ হিসেবে সংরক্ষণ করতে পারবেন।"
      >
        <Button type="button" onClick={() => window.print()}>
          <Printer className="w-4 h-4" />
          প্রিন্ট করুন
        </Button>
      </PageHeader>

      <div className="flex justify-center py-4">
        <div className="w-full max-w-sm bg-white rounded-2xl border border-[#DCE2EA] shadow-md overflow-hidden">
          {/* Card Header */}
          <div className="bg-[#142C49] px-6 py-5 text-center border-b-4 border-[#C92332]">
            <div className="inline-flex bg-white px-4 py-1.5 rounded-md shadow-xs mb-2">
              <img
                src="/images/the-press-time-logo.png"
                alt="THE PRESS TIME"
                className="h-7 w-auto object-contain"
              />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FDA4AF]">
              OFFICIAL PRESS CREDENTIAL
            </p>
          </div>

          {/* Card Body */}
          <div className="px-6 py-6 text-center">
            <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-[#142C49] to-[#1E3E66] text-white font-serif font-extrabold text-3xl grid place-items-center shadow-sm ring-4 ring-[#F2F4F7] mb-4">
              {initials || "TPT"}
            </div>

            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FCEEEF] text-[#C92332] text-xs font-bold mb-2">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>{roleLabel}</span>
            </div>

            <h2 className="text-xl font-extrabold text-[#142C49] leading-snug">
              {displayName}
            </h2>
            <p className="text-xs font-mono font-bold text-[#525B66] mt-1 tracking-wider">
              ID: {idNumber}
            </p>

            <div className="mt-5 pt-4 border-t border-[#E2E6EC] space-y-2 text-left text-xs text-[#334155]">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#C92332] shrink-0" />
                <span className="truncate">{user?.email || "—"}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#C92332] shrink-0" />
                <span>কর্মক্ষেত্র: {user?.area || "কেন্দ্রীয় নিউজরুম, ঢাকা"}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>অবস্থা: সক্রিয় (Valid • ২০২৬)</span>
              </div>
            </div>
          </div>

          {/* Card Footer */}
          <div className="bg-[#F2F4F7] px-6 py-3 border-t border-[#E2E6EC] text-center">
            <p className="text-[11px] font-semibold text-[#142C49]">
              THE PRESS TIME • সময়ের সংবাদ
            </p>
            <p className="text-[10px] text-[#525B66]">
              thepresstime.com • Independent Digital News Media
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
