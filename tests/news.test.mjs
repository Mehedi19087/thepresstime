import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { renderArticlePage } from '../src/lib/article-page.server.js';
import { normalizeArticle, plainParagraphs, publicationDate, safeArticleHtml, safeVideoUrl, decodeSegment } from '../src/lib/news-format.js';
import { getArticles, getHomepageArticles, getCategories, getArticle, getCategoryArticles } from '../src/lib/news.js';
import { cacheNewsRequest } from '../src/lib/news-cache.js';
import { navigationItems, isHomeCategory } from '../src/lib/navigation.js';
import { buildEditionPages, formatCompactBanglaDate, getEditionDays, storyExcerpt } from '../src/lib/epaper.js';

const category={id:1,name:'অর্থনীতি',slug:'business'};
const article={id:1,slug:'বাংলা-সংবাদ',title:'বাংলা সংবাদ',category,status:'PUBLISHED',published_at:'2026-11-09T20:00:00Z'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});

// These checks protect the boundary between API content and the public pages.
test('publication dates use Bangladesh time at the midnight boundary',()=>{
 assert.equal(publicationDate('2026-11-09T20:00:00Z'),'2026-11-10');
 assert.equal(publicationDate('invalid'),'');
});
test('article text removes executable markup and preserves separate paragraphs',()=>{
 assert.deepEqual(plainParagraphs('<p>প্রথম &amp; দ্বিতীয়</p><script>alert(1)</script><p>শেষ<br>লাইন</p>'),['প্রথম & দ্বিতীয়','শেষ','লাইন']);
});
test('safeArticleHtml preserves safe formatting tags and strips scripts and attributes',()=>{
 const html=safeArticleHtml('<p onclick="x()" style="text-align: justify; background:url(javascript:1)"><strong style="color:#dc2626">বোল্ড</strong> ও <span style="color: rgb(11, 37, 69)">রঙিন</span> ও <em>ইটালিক</em></p><script>alert(1)</script>');
 assert.equal(html,'<p style="text-align:justify"><strong style="color:#dc2626">বোল্ড</strong> ও <span style="color:rgb(11, 37, 69)">রঙিন</span> ও <em>ইটালিক</em></p>');
 assert.equal(safeArticleHtml('প্রথম অনুচ্ছেদ\n\nদ্বিতীয় অনুচ্ছেদ'),'<p>প্রথম অনুচ্ছেদ</p><p>দ্বিতীয় অনুচ্ছেদ</p>');
});
test('normalization preserves real AI and audio output without inventing content',()=>{
 const data=normalizeArticle({...article,ai_summary:'সারসংক্ষেপ।',audio_status:'PENDING',audio_file_url:null});
 assert.equal(data.aiSummary,'সারসংক্ষেপ।');assert.equal(data.audioStatus,'PENDING');assert.equal(data.audioUrl,'');
 assert.deepEqual(data.content,[]);assert.equal(data.author,'নিজস্ব প্রতিবেদক');assert.equal(data.views,null);
});
test('video embeds allow supported YouTube URLs and reject executable or unknown hosts',()=>{
 assert.equal(safeVideoUrl('https://youtu.be/abc123'),'https://www.youtube-nocookie.com/embed/abc123');
 assert.equal(safeVideoUrl('https://www.youtube.com/watch?v=abc123'),'https://www.youtube-nocookie.com/embed/abc123');
 assert.equal(safeVideoUrl('javascript:alert(1)'),'');
 assert.equal(safeVideoUrl('https://example.com/embed/a'),'');
});
test('generated reel files remain playable while unknown embed URLs stay blocked',()=>{
 const url='https://res.cloudinary.com/example/video/upload/v123/article.mp4';
 assert.equal(safeVideoUrl(url),url);
 assert.equal(normalizeArticle({...article,video_url:url}).videoUrl,url);
 assert.equal(safeVideoUrl('https://example.com/news.webm?version=2'),'https://example.com/news.webm?version=2');
 assert.equal(safeVideoUrl('https://example.com/page.html'),'');
});
test('saved menu categories use the right pages without duplicate utility links',()=>{
 const categories=[{slug:'latest',name:'সর্বশেষ'},{slug:'bangladesh',name:'বাংলাদেশ'},{slug:'photostory',name:'ছবি'},{slug:'tube',name:'ভিডিও'},{slug:'newstoday',name:'আজকের সংবাদ'},{slug:'archive',name:'আর্কাইভ'}];
 const items=navigationItems(categories);
 assert.deepEqual(items.map(i=>i.href),['/archive','/category/bangladesh','/photostory','/tube','/newstoday','/archive-calendar']);
 assert.equal(new Set(items.map(i=>i.href)).size,categories.length);
 assert.equal(navigationItems([]).length,12);
 assert.deepEqual(categories.filter(c=>isHomeCategory(c.slug)).map(c=>c.slug),['bangladesh']);
 assert.equal(isHomeCategory('contact'),false);
});
test('district pages request the backend district grouping instead of losing tagged stories',async(t)=>{
 let requested='';
 t.mock.method(globalThis,'fetch',async(url)=>{requested=url;return json([{...article,districts:[{name:'ঢাকা',slug:'dhaka'}]}]);});
 const data=await getCategoryArticles('jela-songbad','dhaka');
 const url=new URL(requested);
 assert.equal(url.searchParams.get('category'),'jela-songbad');
 assert.equal(url.searchParams.get('district'),'dhaka');
 assert.equal(data.articles[0].category,'business');
 assert.equal(data.error,false);
});
test('Bangla route segments work in decoded and encoded forms',()=>{
 assert.equal(decodeSegment(encodeURIComponent(article.slug)),article.slug);
 assert.equal(decodeSegment(article.slug),article.slug);
 assert.equal(decodeSegment('100%'),'100%');
});
test('dataset follows pagination, sends the portal header, and excludes drafts',async(t)=>{
 const requests=[];
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  requests.push({url,options});
  if(url.includes('/categories/'))return json([category]);
  if(url.includes('page=2'))return json({results:[{...article,id:2,slug:'draft',status:'DRAFT'}],next:null});
  return json({results:[article],next:'https://newspaper.167.86.79.144.sslip.io/api/news/articles/?page=2'});
 });
 const [articles, categories]=await Promise.all([getArticles(), getCategories()]);
 assert.equal(articles.length,1);assert.equal(categories[0].slug,'business');
 assert.equal(requests.length,3);
 assert.ok(requests.every(({options})=>options.headers['X-Tenant-Slug']==='thepresstime'));
});
test('a failed feed rejects independently of the category list',async(t)=>{
 t.mock.method(globalThis,'fetch',async(url)=>url.includes('/categories/') ? json([category]) : json({detail:'unavailable'},503));
 await assert.rejects(getArticles(), { status: 503 });
 assert.equal((await getCategories())[0].slug,'business');
});
test('news cache shares requests for 30 seconds and retries failed refreshes',async(t)=>{
 t.mock.timers.enable({ apis: ['Date'], now: 0 });
 let calls=0;
 const request=cacheNewsRequest(async()=>{
  calls++;
  if (calls===2) throw new Error('Unavailable');
  return calls;
 });
 assert.deepEqual(await Promise.all([request.load(), request.load()]), [1,1]);
 t.mock.timers.tick(29_999);
 assert.equal(await request.load(),1);
 t.mock.timers.tick(1);
 await assert.rejects(request.load(), /Unavailable/);
 assert.equal(request.read(),1);
 assert.equal(await request.load(),3);
});
test('detail lookups encode a Bangla slug exactly once and distinguish missing from failed',async(t)=>{
 let requested='';
 t.mock.method(globalThis,'fetch',async(url)=>{requested=url;return json(article);});
 const data=await getArticle(encodeURIComponent(article.slug));
 assert.equal(data.article.id,article.slug);assert.ok(requested.endsWith(encodeURIComponent(article.slug)+'/'));
 globalThis.fetch=async()=>json({},404);
 assert.equal((await getArticle('missing')).notFound,true);
 globalThis.fetch=async()=>json({},503);
 assert.equal((await getArticle('failed')).error,true);
});

test('article previews expose the featured image and escaped metadata in the initial HTML', async (t) => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  t.mock.method(globalThis, 'fetch', async () => json({
    ...article,
    title: 'বাংলা সংবাদ " & <বিশেষ>',
    featured_image_url: '/media/article.webp?width=1200&height=630',
    excerpt: 'সংবাদের বিবরণ',
  }));
  const page = await renderArticlePage(html, encodeURIComponent(article.slug), {
    apiBase: 'https://news-api.example',
    tenant: 'thepresstime',
  });
  assert.equal(page.status, 200);
  const head = page.html.split('</head>')[0];
  assert.ok(head.includes('property="og:image" content="https://news-api.example/media/article.webp?width=1200&amp;height=630"'));
  assert.ok(head.includes('name="twitter:image" content="https://news-api.example/media/article.webp'));
  assert.ok(head.includes('বাংলা সংবাদ &quot; &amp; &lt;বিশেষ&gt;'));
  assert.ok(head.includes(`rel="canonical" href="https://thepresstime.com/news/${encodeURIComponent(article.slug)}"`));
});

test('article previews use the site shell for missing, unpublished, or unavailable articles', async (t) => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const fetch = t.mock.method(globalThis, 'fetch', async () => json({ ...article, status: 'DRAFT' }));
  assert.deepEqual(await renderArticlePage(html, article.slug), { status: 404, html });
  fetch.mock.mockImplementation(async () => json({}, 404));
  assert.deepEqual(await renderArticlePage(html, article.slug), { status: 404, html });
  fetch.mock.mockImplementation(async () => json({}, 503));
  assert.deepEqual(await renderArticlePage(html, article.slug), { status: 200, html });
});

test('e-paper paginates front and inside broadsheet pages and formats compact Bangla dates', () => {
  assert.equal(formatCompactBanglaDate('2026-12-12'), '১২-১২-২০২৬');
  assert.equal(formatCompactBanglaDate('latest'), 'সর্বশেষ সংখ্যা');
  assert.equal(storyExcerpt({ subtitle: 'সংক্ষিপ্ত বিবরণ' }, 10), 'সংক্ষিপ্ত…');

  const stories = Array.from({ length: 16 }, (_, idx) => ({
    id: `story-${idx + 1}`,
    title: `শিরোনাম ${idx + 1}`,
    categoryLabel: idx < 9 ? 'বাংলাদেশ' : 'আন্তর্জাতিক',
    publishedISO: idx < 10 ? '2026-12-12T06:00:00Z' : '2026-12-11T06:00:00Z',
  }));
  const days = getEditionDays(stories);
  assert.deepEqual(days, [['2026-12-12', 10], ['2026-12-11', 6]]);

  const pages = buildEditionPages(stories);
  assert.equal(pages.length, 3);
  assert.equal(pages[0].kind, 'front');
  assert.equal(pages[0].stories.length, 9);
  assert.equal(pages[1].kind, 'inside');
  assert.equal(pages[1].stories.length, 6);
  assert.equal(pages[2].stories.length, 1);
  assert.deepEqual(buildEditionPages([]), []);
});

test('getHomepageArticles flattens ?homepage=1 sections, deduplicates slugs, and excludes drafts', async (t) => {
  let requestedUrl = '';
  t.mock.method(globalThis, 'fetch', async (url) => {
    requestedUrl = url;
    return json({
      latest: [
        { ...article, id: 10, slug: 'lead-story', published_at: '2026-12-14T10:00:00Z' },
        { ...article, id: 11, slug: 'draft-story', status: 'DRAFT', published_at: '2026-12-14T11:00:00Z' },
      ],
      opinion: [
        { ...article, id: 12, slug: 'opinion-story', published_at: '2026-12-13T10:00:00Z' },
      ],
      sections: {
        national: [
          { ...article, id: 10, slug: 'lead-story', published_at: '2026-12-14T10:00:00Z' },
          { ...article, id: 13, slug: 'national-story', published_at: '2026-12-14T08:00:00Z' },
        ],
      },
    });
  });

  const list = await getHomepageArticles();
  assert.ok(requestedUrl.endsWith('/api/news/articles/?homepage=1'));
  assert.deepEqual(list.map((a) => a.id), ['lead-story', 'national-story', 'opinion-story']);
});

test('translate helpers detect English mode from googtrans cookie or stored preference', async () => {
  const { readGoogTransCookie, isEnglishActive } = await import('../src/lib/translate.js');
  assert.equal(readGoogTransCookie('theme=dark; googtrans=%2Fbn%2Fen; foo=1'), '/bn/en');
  assert.equal(isEnglishActive({ cookieString: 'googtrans=/bn/en', storedLang: 'bn' }), true);
  assert.equal(isEnglishActive({ cookieString: 'googtrans=/bn/bn', storedLang: 'en' }), false);
  assert.equal(isEnglishActive({ cookieString: '', storedLang: 'en' }), true);
  assert.equal(isEnglishActive({ cookieString: '', storedLang: '' }), false);
});


