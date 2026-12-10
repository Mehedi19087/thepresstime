import PageMetadata from "@/components/common/PageMetadata";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ArchiveCalendar from "@/components/news/ArchiveCalendar";
import { publicationDate } from "@/lib/news-format";

export default function ArchiveCalendarPage(){const today=publicationDate(new Date());return <><PageMetadata title="খবরের আর্কাইভ | THE PRESS TIME" /><Header/><main className="site-width journal-category"><div className="journal-page-heading"><div><span>পুরোনো সংবাদ খুঁজুন</span><h1>খবরের আর্কাইভ</h1></div></div><ArchiveCalendar today={today}/></main><Footer/></>;}
