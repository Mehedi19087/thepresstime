import { useState } from "react";
import { AdminLayout, PageHeader, getRoleLabel } from "@/components/admin/AdminLayout.jsx";
import { useAdminAuth } from "@/lib/admin-auth.jsx";
import { profileApi } from "@/lib/api-client.js";
import { Button, Input, Label } from "@/components/admin/ui.jsx";
import { CheckCircle2, Info, Save } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAdminAuth();
  const [firstName, setFirstName] = useState(user?.first_name || "");
  const [lastName, setLastName] = useState(user?.last_name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [area, setArea] = useState(user?.area || "");
  const [address, setAddress] = useState(user?.address || "");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await profileApi.update({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim(),
        area: area.trim(),
        address: address.trim(),
      });
      setStatus({ type: "success", text: "ব্যক্তিগত তথ্য সফলভাবে সংরক্ষণ করা হয়েছে।" });
    } catch (err) {
      if (err?.status === 404) {
        setStatus({
          type: "info",
          text: "ব্যাকএন্ডে /api/accounts/me/ API যুক্ত হলে আপনার প্রোফাইল পরিবর্তন সার্ভারে সংরক্ষিত হবে।",
        });
      } else {
        setStatus({ type: "error", text: err?.message || "তথ্য সংরক্ষণ করা যায়নি।" });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout>
      <PageHeader
        title="ব্যক্তিগত তথ্য ও ঠিকানা"
        description="আপনার প্রতিনিধি প্রোফাইল, যোগাযোগ নম্বর এবং কর্মক্ষেত্রের তথ্য পরিচালনা করুন।"
      />

      <div className="max-w-2xl bg-white rounded-2xl border border-[#E2E6EC] p-6 shadow-xs">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">প্রথম নাম (First Name)</Label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="যেমন: Kamrul"
              />
            </div>
            <div>
              <Label htmlFor="lastName">শেষ নাম (Last Name)</Label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="যেমন: Islam"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">ইমেইল (পরিবর্তনযোগ্য নয়)</Label>
              <Input id="email" value={user?.email || ""} disabled className="bg-[#F2F4F7]" />
            </div>
            <div>
              <Label htmlFor="role">পদবি</Label>
              <Input id="role" value={getRoleLabel(user?.role)} disabled className="bg-[#F2F4F7]" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone">মোবাইল নম্বর</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="০১XXXXXXXXX"
              />
            </div>
            <div>
              <Label htmlFor="area">কর্মক্ষেত্র / জেলা</Label>
              <Input
                id="area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="যেমন: ঢাকা / রাজশাহী"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="address">পূর্ণ ঠিকানা</Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="বাসা/রোড, থানা, জেলা"
            />
          </div>

          {status && (
            <div
              className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
                status.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : status.type === "info"
                  ? "bg-amber-50 border-amber-200 text-amber-900"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {status.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{status.text}</span>
            </div>
          )}

          <div className="pt-2">
            <Button type="submit" disabled={saving}>
              <Save className="w-4 h-4" />
              {saving ? "সংরক্ষণ হচ্ছে…" : "পরিবর্তন সংরক্ষণ করুন"}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
