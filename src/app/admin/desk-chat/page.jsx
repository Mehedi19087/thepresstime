import { useEffect, useState } from "react";
import { AdminLayout, PageHeader, getDisplayName } from "@/components/admin/AdminLayout.jsx";
import { deskChatApi } from "@/lib/api-client.js";
import { useAdminAuth } from "@/lib/admin-auth.jsx";
import { Button, Input } from "@/components/admin/ui.jsx";
import { Info, MessageSquare, Send } from "lucide-react";

export default function DeskChatPage() {
  const { user } = useAdminAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [backendPending, setBackendPending] = useState(false);

  useEffect(() => {
    deskChatApi
      .list()
      .then((data) => {
        setMessages(Array.isArray(data) ? data : data?.results || []);
        setBackendPending(false);
      })
      .catch((err) => {
        if (err?.status === 404) setBackendPending(true);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSend(e) {
    e.preventDefault();
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      const saved = await deskChatApi.send(content);
      setMessages((prev) => [...prev, saved]);
      setText("");
      setBackendPending(false);
    } catch (err) {
      if (err?.status === 404) {
        setBackendPending(true);
        setMessages((prev) => [
          ...prev,
          {
            id: `local-${Date.now()}`,
            sender_name: getDisplayName(user),
            message: content,
            created_at: new Date().toISOString(),
            localOnly: true,
          },
        ]);
        setText("");
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <AdminLayout>
      <PageHeader
        title="ডেস্ক চ্যাট"
        description="রিপোর্টার ও সম্পাদকদের সরাসরি নিউজরুম যোগাযোগ কক্ষ।"
      />

      {backendPending && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <p>
            ব্যাকএন্ডে <code>/api/news/desk-chat/</code> API যুক্ত হলে সব বার্তা স্থায়ীভাবে সংরক্ষিত ও সিঙ্ক হবে।
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#E2E6EC] shadow-xs flex flex-col h-[520px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#FAFBFC]">
          {loading ? (
            <p className="text-center text-sm text-[#525B66] py-12">বার্তা লোড হচ্ছে…</p>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-[#525B66] gap-2">
              <div className="w-12 h-12 rounded-2xl bg-[#EDF2F7] text-[#142C49] grid place-items-center">
                <MessageSquare className="w-6 h-6" />
              </div>
              <p className="font-semibold text-[#142C49]">এখনো কোনো বার্তা নেই</p>
              <p className="text-xs max-w-xs">
                নিউজ ডেস্ক বা সম্পাদকের সাথে দ্রুত যোগাযোগ করতে নিচে বার্তা লিখুন।
              </p>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="bg-white border border-[#E2E6EC] rounded-xl px-4 py-3 max-w-xl"
              >
                <div className="flex items-center justify-between gap-3 mb-1">
                  <span className="text-xs font-bold text-[#142C49]">
                    {m.sender_name || m.sender_email || "নিউজ ডেস্ক"}
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    {m.localOnly ? "লোকাল প্রিভিউ" : new Date(m.created_at).toLocaleTimeString("bn-BD")}
                  </span>
                </div>
                <p className="text-sm text-[#20242A] leading-relaxed">{m.message}</p>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="p-3.5 border-t border-[#E2E6EC] bg-white flex items-center gap-2.5"
        >
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="নিউজ ডেস্কে বার্তা লিখুন..."
            className="flex-1"
          />
          <Button type="submit" disabled={sending || !text.trim()}>
            <Send className="w-4 h-4" />
            পাঠান
          </Button>
        </form>
      </div>
    </AdminLayout>
  );
}
