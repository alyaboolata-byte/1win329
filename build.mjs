// Генератор брендового лендинга. Контент — в site.mjs, шаблон — здесь.
import { mkdir, writeFile, cp } from "node:fs/promises";
import { join } from "node:path";
import site from "./site.mjs";
import articles from "./articles.mjs";

const root = new URL(".", import.meta.url).pathname;
const out = join(root, "dist");
const esc = v => String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const url = p => site.origin + (p === "/" ? "/" : `/${p}/`);

const nav = site.nav.map(([p,t]) => `<a href="${p==="/"?"/":`/${p}/`}">${esc(t)}</a>`).join("");
const footNav = site.footNav.map(([p,t]) => `<a href="/${p}/">${esc(t)}</a>`).join("");

// Блок прямого ответа и таблица фактов.
// Зачем: поисковые роботы и нейросети вытаскивают в сниппет первые 40–60 слов,
// а конкретные числа повышают шанс попасть в ответ. Таблица даёт структуру,
// которую модель разбирает без разметки. Данные берутся из page.verdict.
function verdictBlock(v) {
  if (!v) return "";
  const rows = (v.facts || []).map(([k, val]) =>
    `<tr><th scope="row">${esc(k)}</th><td>${esc(val)}</td></tr>`).join("");
  const table = rows ? `<table class="facts"><caption>Коротко о главном</caption><tbody>${rows}</tbody></table>` : "";
  return `<div class="verdict"><p class="verdict-answer">${esc(v.answer)}</p></div>`;
}

function shell({ slug, title, description, h1, lead, body, schema = "WebPage", faq = null, verdict = null, hero = false }) {
  const canonical = url(slug);
  const ld = [{ "@context":"https://schema.org", "@type":"WebSite", name: site.brandName, url: site.origin, inLanguage:"ru-RU" },
              { "@context":"https://schema.org", "@type": schema, name: h1, url: canonical, inLanguage:"ru-RU", isPartOf:{ "@type":"WebSite", url: site.origin } }];
  if (faq) ld.push({ "@context":"https://schema.org", "@type":"FAQPage",
    mainEntity: faq.map(([q,a]) => ({ "@type":"Question", name:q, acceptedAnswer:{ "@type":"Answer", text:a } })) });
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical}"><meta property="og:type" content="website"><meta property="og:site_name" content="1win329.ru"><meta property="og:locale" content="ru_RU">
<meta name="theme-color" content="#0a1330"><link rel="icon" href="/img/1win-logo.png" type="image/png"><link rel="stylesheet" href="/style.css?v=${site.cssVersion}">
${site.verification.map(([n,c]) => `<meta name="${n}" content="${c}">`).join("")}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${site.metrika ? `<script>(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${site.metrika},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});</script><noscript><div><img src="https://mc.yandex.ru/watch/${site.metrika}" style="position:absolute;left:-9999px" alt=""></div></noscript>` : ""}
<script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","z4hga74dmt");</script>
</head><body>
<a class="skip" href="#main">К содержанию</a>
<header class="hdr"><div class="wrap hdr-in"><a class="logo" href="/"><img src="/img/1win-logo.png" width="112" height="58" alt="1win"></a>
<nav class="nav" id="nav" aria-label="Главное меню">${nav}</nav>
<div class="hdr-cta"><a class="hdr-grab" href="${site.aff}" rel="nofollow sponsored noopener" target="_blank"><img src="/img/grab-bonus.png" alt="Grab your bonus — 1win" height="40"></a><a class="btn btn-ghost" href="/vhod/">Вход</a><a class="btn btn-main" href="/registraciya/">Регистрация</a></div>
<button class="burger" type="button" aria-label="Меню" aria-controls="nav" aria-expanded="false" onclick="var n=document.getElementById('nav');n.classList.toggle('open');this.setAttribute('aria-expanded',n.classList.contains('open'))"><span class="burger-lines" aria-hidden="true"><i></i><i></i><i></i></span></button></div></header>
<main id="main">
<section class="hero"><div class="wrap">
<h1>${esc(h1)}</h1><p class="lead">${esc(lead)}</p>
<div class="hero-cta"><a class="btn btn-main btn-lg" href="https://go.apswatchbracelet.com/1win329-ru" rel="nofollow sponsored noopener" target="_blank">${esc(site.ctaText)}</a><a class="btn btn-ghost btn-lg" href="/${site.heroAlt[0]}/">${esc(site.heroAlt[1])}</a></div>
</div></section>
<div class="wrap grid"><article class="art">${articleBanner(slug)}${verdictBlock(verdict)}${body}</article>
<aside class="side"><div class="card"><strong>Разделы</strong>${site.side.map(([p,t]) => `<a href="/${p}/">${esc(t)}</a>`).join("")}</div>
<div class="card promo"><strong>${esc(site.brandName)}</strong><p>${esc(site.sideText)}</p><a class="btn btn-main" href="https://go.apswatchbracelet.com/1win329-ru" rel="nofollow sponsored noopener" target="_blank">Регистрация</a></div></aside></div>
</main>
${bottomSupport()}<footer class="ftr"><div class="wrap"><nav class="ftr-nav">${footNav}</nav>
<p class="ftr-copy">© ${new Date().getFullYear()} ${esc(site.domain)}</p></div></footer>
<script>document.addEventListener('click',function(e){var a=e.target.closest('a[rel~="sponsored"]');if(!a||typeof ym!=='function')return;ym(${site.metrika||0},'reachGoal','cta_click',{page:location.pathname});});</script>
</body></html>`;
}

const bannerLink = ({ src, alt }) => `<a class="banner" href="${site.aff}" rel="nofollow sponsored noopener" target="_blank"><img src="${src}" alt="${esc(alt)}" loading="lazy" width="600"></a>`;
// Блок акций: сетка карточек с кнопками, широкий баннер поддержки, кнопка-полоса.
const promoBlock = () => {
  const [gift, dep, cashback, support, grab] = site.banners;
  const card = (bn, cta, cls = "btn-green") => `<div class="pcard"><a class="pimg" href="${site.aff}" rel="nofollow sponsored noopener" target="_blank"><img src="${bn.src}" alt="${esc(bn.alt)}" loading="lazy"></a><a class="btn ${cls}" href="https://go.apswatchbracelet.com/1win329-ru" rel="nofollow sponsored noopener" target="_blank">${cta}</a></div>`;
  return `<section class="promo-block" aria-label="Акции"><h2>Акции и бонусы 1win</h2><div class="promo-grid">${card(gift,"Забрать бонус")}${card(dep,"Получить +100%")}${card(cashback,"Вернуть кешбэк")}</div></section>`;
};
const bottomSupport = () => `<section class="bottom-support"><div class="bs-card"><div class="bs-text"><div class="bs-title">Поддержка <span class="bs-pill">24/7</span></div><p>Напишите нам, если остались вопросы</p></div><img class="bs-agent" src="/img/support-agent.png" alt="Консультант поддержки 1win" width="190" height="290" loading="lazy"><a class="bs-btn" href="https://go.apswatchbracelet.com/1win329-ru" rel="nofollow sponsored noopener" target="_blank">Написать в поддержку</a></div></section>`;
// тематические баннеры для статей — по слагу страницы
const pageBanner = {
  registraciya: ["bonus-500-ru.svg", "Бонус 1win +500% на первый депозит, промокод GETMY500"],
  bonus: ["bonus-500-ru.svg", "Бонус 1win +500% на первый депозит, промокод GETMY500"],
  casino: ["cashback-30.webp", "Кешбэк до 30% в казино 1win"],
  zerkalo: ["bonus-gift.webp", "1 доступный бонус 1win"],
  vhod: ["bonus-gift.webp", "1 доступный бонус 1win"],
  sport: ["bonus-500-ru.svg", "Бонус 1win +500% на первый депозит, промокод GETMY500"],
  skachat: ["bonus-500-ru.svg", "Бонус 1win +500% на первый депозит, промокод GETMY500"],
};
const articleBanner = slug => pageBanner[slug] ? `<a class="banner art-banner" href="${site.aff}" rel="nofollow sponsored noopener" target="_blank"><img src="/img/${pageBanner[slug][0]}" alt="${esc(pageBanner[slug][1])}" loading="lazy"></a>` : "";
const bonusCard = () => `${site.heroBanner ? `<a class="banner banner-hero" href="${site.aff}" rel="nofollow sponsored noopener" target="_blank"><img src="${site.heroBanner.src}" alt="${esc(site.heroBanner.alt)}" width="1034" height="394"></a>` : ""}<div class="bonus"><div><span class="eyebrow">Приветственное предложение</span><strong>${esc(site.bonusHeadline)}</strong><p>${esc(site.bonusNote)}</p></div><a class="btn btn-main" href="https://go.apswatchbracelet.com/1win329-ru" rel="nofollow sponsored noopener" target="_blank">${esc(site.ctaText)}</a></div>`;
const faqBlock = faq => `<h2>Частые вопросы</h2>${faq.map(([q,a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}`;

async function emit(slug, html) {
  const dir = slug === "/" ? out : join(out, slug);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "index.html"), html);
}

await mkdir(out, { recursive: true });
const urls = [];
for (const p of site.pages) {
  const body = (p.hero ? bonusCard() : "") + p.body + (articles[p.slug] || "") + (p.faq ? faqBlock(p.faq) : "");
  await emit(p.slug, shell({ ...p, body, schema: p.faq ? "WebPage" : "Article" }));
  urls.push([url(p.slug), p.priority ?? 0.7]);
}
await emit("404", shell({ slug:"404", title:"Страница не найдена", description:"Страница не найдена", h1:"Страница не найдена", lead:"Такой страницы нет. Вернитесь на главную.", body:"" }).replace('<link rel="canonical"', '<meta name="robots" content="noindex"><link rel="canonical"'));
await writeFile(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u,pr]) => `  <url><loc>${u}</loc><changefreq>weekly</changefreq><priority>${pr}</priority></url>`).join("\n")}\n</urlset>\n`);
await writeFile(join(out, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /404/\n\nUser-agent: Yandex\nAllow: /\nClean-param: utm_source&utm_medium&utm_campaign&utm_term&utm_content&sub_id\n\nSitemap: ${site.origin}/sitemap.xml\nHost: ${site.domain}\n`);
await writeFile(join(out, `${site.indexnow}.txt`), site.indexnow);
await cp(join(root, "style.css"), join(out, "style.css"));
await cp(join(root, "favicon.svg"), join(out, "favicon.svg"));
await cp(join(root, "img"), join(out, "img"), { recursive: true });
await cp(join(root, "58ead5596ddf95c468005924e1bfb3ac.txt"), join(out, "58ead5596ddf95c468005924e1bfb3ac.txt"));
console.log(`Built ${urls.length} pages → dist/`);


