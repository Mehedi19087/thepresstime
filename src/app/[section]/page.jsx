import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { AdSlot } from "@/components/common/NewsElements";
import { useParams } from "react-router-dom";
import { useNews } from "@/components/news/NewsProvider";
import PageMetadata from "@/components/common/PageMetadata";
import NotFound from "../not-found";

const pages = {
  about: {
    title: "আমাদের সম্পর্কে",
    paragraphs: [
      "THE PRESS TIME (দ্য প্রেস টাইম — সময়ের সংবাদ) একটি স্বাধীন, নিরপেক্ষ ও আন্তর্জাতিক মানের ডিজিটাল সংবাদমাধ্যম। বাংলাদেশ ও বিশ্বের গুরুত্বপূর্ণ সংবাদ, মানবাধিকার, জলবায়ু ও পরিবেশ, রাজনীতি, অর্থনীতি এবং গভীর অনুসন্ধানী প্রতিবেদন প্রকাশ করাই আমাদের মূল লক্ষ্য।",
      "আমাদের নিউজরুম আধুনিক প্রযুক্তি ও দায়িত্বশীল মানবিক যাচাই-বাছাইয়ের সমন্বয়ে দ্রুত, নির্ভুল ও তথ্যভিত্তিক সাংবাদিকতা নিশ্চিত করে।",
    ],
  },
  contact: {
    title: "যোগাযোগ",
    paragraphs: [
      "সম্পাদকীয় ও বার্তা বিভাগ: THE PRESS TIME (দ্য প্রেস টাইম), ঢাকা, বাংলাদেশ।",
      "ইমেইল: newsroom@thepresstime.com (সংবাদ ও প্রেস বিজ্ঞপ্তি) • editor@thepresstime.com (সম্পাদকীয়)।",
      "সংবাদ সংশোধন, পাঠকের মতামত বা বিজ্ঞাপন সংক্রান্ত যেকোনো যোগাযোগের জন্য আমাদের বার্তা বিভাগে ইমেইল করুন।",
    ],
  },
  "editorial-policy": {
    title: "সম্পাদকীয় নীতিমালা",
    paragraphs: [
      "THE PRESS TIME স্বাধীন, নিরপেক্ষ ও তথ্যনিষ্ঠ সাংবাদিকতায় বিশ্বাসী। প্রতিটি সংবাদ প্রকাশের আগে মূল সূত্র যাচাই, একাধিক পক্ষের বক্তব্য গ্রহণ এবং সম্পাদকীয় অনুমোদন বাধ্যতামূলক।",
      "AI-সহায়তায় প্রস্তুতকৃত কোনো খসড়া বা অনুবাদ কখনোই মানবিক যাচাই ও সম্পাদকের চূড়ান্ত অনুমোদন ছাড়া প্রকাশ করা হয় না।",
      "অনুসন্ধানী ও মানবাধিকার বিষয়ক প্রতিবেদনে তথ্যসূত্রের সুরক্ষা এবং আন্তর্জাতিক সাংবাদিকতার নৈতিক মানদণ্ড কঠোরভাবে অনুসরণ করা হয়।",
    ],
  },
  "correction-policy": {
    title: "সংশোধন ও প্রত্যাহার নীতিমালা",
    paragraphs: [
      "প্রকাশিত কোনো সংবাদে তথ্যগত ত্রুটি ধরা পড়লে THE PRESS TIME দ্রুত ও স্বচ্ছভাবে তা সংশোধন করে এবং প্রতিবেদনের নিচে সংশোধনের সময় ও কারণ উল্লেখ করে।",
      "কোনো সংবাদে ত্রুটি আপনার নজরে এলে প্রমাণসহ editor@thepresstime.com ঠিকানায় জানানোর অনুরোধ রইল।",
    ],
  },
  advertise: {
    title: "বিজ্ঞাপন দিন",
    paragraphs: [
      "THE PRESS TIME-এ ব্যানার বিজ্ঞাপন, ডিরেক্ট ব্র্যান্ড ক্যাম্পেইন, স্পনসরড কনটেন্ট, ভিডিও স্পনসরশিপ এবং নিউজলেটার স্পনসরশিপের সুযোগ রয়েছে।",
      "বিজ্ঞাপন সংক্রান্ত প্রস্তাবনার জন্য ads@thepresstime.com ঠিকানায় যোগাযোগ করুন।",
    ],
  },
  "ad-disclosure": {
    title: "বিজ্ঞাপন ও স্পনসরড কনটেন্ট নীতিমালা",
    paragraphs: [
      "THE PRESS TIME-এ সম্পাদকীয় সংবাদ এবং অর্থের বিনিময়ে প্রকাশিত স্পনসরড কনটেন্টের মধ্যে সর্বদা স্পষ্ট পার্থক্য বজায় রাখা হয়।",
      "যেকোনো স্পনসরড প্রতিবেদন বা বাণিজ্যিক প্রচারণা স্পষ্ট 'বিজ্ঞাপন' বা 'স্পনসরড' লেবেলসহ প্রকাশ করা হয়।",
    ],
  },
  privacy: {
    title: "গোপনীয়তা নীতি",
    paragraphs: [
      "সংবাদ সংরক্ষণ বা ডার্ক মোড পছন্দের তথ্য আপনার ব্রাউজারেই সংরক্ষিত থাকে। ব্রাউজারের তথ্য মুছে দিলে সংরক্ষিত তালিকাও মুছে যাবে।",
      "নিউজলেটার সাবস্ক্রিপশনের ইমেইল কেবল দৈনিক ব্রিফিং পাঠানোর কাজে ব্যবহৃত হয় এবং কখনো তৃতীয় পক্ষের কাছে বিক্রি করা হয় না।",
    ],
  },
  terms: {
    title: "ব্যবহারের শর্তাবলি",
    paragraphs: [
      "THE PRESS TIME-এর ওয়েবসাইট ও ডিজিটাল সেবা ব্যবহারের মাধ্যমে আপনি আমাদের সম্পাদকীয় ও কপিরাইট নীতিমালা মেনে নিচ্ছেন।",
      "প্রকাশিত কোনো প্রতিবেদন, ছবি বা ভিডিও পুনঃপ্রকাশের ক্ষেত্রে যথাযথ সূত্র ও লিংক উল্লেখ করা বাধ্যতামূলক।",
    ],
  },
  copyright: {
    title: "কপিরাইট নীতিমালা",
    paragraphs: [
      "© ২০২৬ THE PRESS TIME (দ্য প্রেস টাইম)। এই ওয়েবসাইটে প্রকাশিত সকল লেখা, ছবি, গ্রাফিক্স ও ভিডিওর স্বত্ব THE PRESS TIME কর্তৃক সংরক্ষিত।",
      "পূর্বানুমতি ব্যতীত বাণিজ্যিক উদ্দেশ্যে কোনো কনটেন্ট কপি বা পুনর্বিতরণ করা যাবে না।",
    ],
  },
};

export default function Info() {
  const { section } = useParams();
  const { editorialBoard: board } = useNews();
  const p = Object.hasOwn(pages, section) ? pages[section] : null;
  if (!p) return <NotFound />;

  let paragraphs = p.paragraphs;
  if (section === "about" && board.length > 0) {
    paragraphs = [
      ...p.paragraphs,
      ...board.map((m) => {
        const details = [m.title, m.extra, m.org].filter(Boolean).join(", ");
        return `${m.role}: ${m.name}${details ? ` — ${details}` : ""}।`;
      }),
    ];
  }

  return (
    <>
      <PageMetadata title={`${p.title} | THE PRESS TIME`} />
      <Header />
      <AdSlot />
      <main className="site-width info-page journal-category">
        <div className="journal-page-heading">
          <div>
            <span>THE PRESS TIME</span>
            <h1>{p.title}</h1>
          </div>
        </div>
        <div className="journal-article-body" style={{ margin: 0, maxWidth: "52rem" }}>
          {paragraphs.map((t, idx) => (
            <p key={idx}>{t}</p>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
