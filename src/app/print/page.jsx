import PageMetadata from "@/components/common/PageMetadata";
import Link from "@/components/common/Link";
import { Newspaper } from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";

export default function PrintEdition() {
  return (
    <>
      <PageMetadata title="ই-পেপার (E-Paper) | THE PRESS TIME" />
      <Header />
      <main className="site-width journal-category">
        <div className="journal-page-heading">
          <div>
            <span>THE PRESS TIME • Digital Print Edition</span>
            <h1>ই-পেপার (E-Paper)</h1>
          </div>
        </div>
        <section className="journal-print">
          <Newspaper size={38} className="text-[#C92332] mb-5" />
          <h2>আজকের ই-পেপার সংস্করণ প্রস্তুত হচ্ছে</h2>
          <p>
            THE PRESS TIME-এর দৈনিক ই-পেপার ও প্রিন্ট সংস্করণ শীঘ্রই এখানে যুক্ত করা হবে।
            সর্বশেষ সংবাদ অনলাইন সংস্করণে পড়ুন অথবা আর্কাইভ থেকে তারিখ অনুযায়ী সংবাদ খুঁজুন।
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-4">
            <Link href="/newstoday">আজকের সংবাদ পড়ুন →</Link>
            <Link href="/archive-calendar">আর্কাইভ দেখুন →</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
