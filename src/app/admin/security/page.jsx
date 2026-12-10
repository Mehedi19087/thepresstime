import { useState } from "react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout.jsx";
import { profileApi } from "@/lib/api-client.js";
import { Button, Input, Label } from "@/components/admin/ui.jsx";
import { CheckCircle2, Info, Lock } from "lucide-react";

export default function SecurityPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    if (newPassword.length < 8) {
      setStatus({ type: "error", text: "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।" });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus({ type: "error", text: "নতুন পাসওয়ার্ড দুটি মিলছে না।" });
      return;
    }
    setSaving(true);
    try {
      await profileApi.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setStatus({ type: "success", text: "পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে।" });
    } catch (err) {
      if (err?.status === 404) {
        setStatus({
          type: "info",
          text: "ব্যাকএন্ডে /api/accounts/change-password/ API যুক্ত হলে এখান থেকে পাসওয়ার্ড পরিবর্তন করা যাবে।",
        });
      } else {
        setStatus({ type: "error", text: err?.message || "পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে।" });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout>
      <PageHeader
        title="অ্যাকাউন্ট সিকিউরিটি"
        description="আপনার নিউজরুম অ্যাকাউন্টের পাসওয়ার্ড ও নিরাপত্তা পরিচালনা করুন।"
      />

      <div className="max-w-lg bg-white rounded-2xl border border-[#E2E6EC] p-6 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="currentPassword">বর্তমান পাসওয়ার্ড</Label>
            <Input
              id="currentPassword"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <div>
            <Label htmlFor="newPassword">নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</Label>
            <Input
              id="newPassword"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </div>

          <div>
            <Label htmlFor="confirmPassword">নতুন পাসওয়ার্ড নিশ্চিত করুন</Label>
            <Input
              id="confirmPassword"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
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
              <Lock className="w-4 h-4" />
              {saving ? "আপডেট হচ্ছে…" : "পাসওয়ার্ড পরিবর্তন করুন"}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
