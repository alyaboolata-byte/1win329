import fs from 'node:fs';
import path from 'node:path';
import site from './site.mjs';
import {names,slugs,locales} from './locales.mjs';
import extra from './locales-extra.mjs';
import asia from './locales-asia.mjs';
import final from './locales-final.mjs';
import ptBR from './pt-br.mjs';
Object.assign(locales,extra,asia,final);
locales.pt=ptBR;
names.pt='Português (Brasil)';
const out='dist',origin=site.origin,all=Object.keys(names);
if(all.length!==17||Object.keys(locales).length!==16)throw Error('Expected 17 languages');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const href=(code,slug='/')=>(code==='ru'?'':`/${code}`)+(slug==='/'?'/':`/${slug}/`);
const root=fs.readFileSync(path.join(out,'index.html'),'utf8');
const scripts=[...root.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/g)].filter(m=>!m[0].includes('application/ld+json')).map(m=>m[0]).join('');
const verifications=site.verification.map(([n,c])=>`<meta name="${n}" content="${esc(c)}">`).join('');
const primary=[...slugs,'faq','kontakty','o-proekte'];
const urls=[];
const ru={ui:['Вход','Зеркало','Регистрация','Скачать','Казино','Спорт','Бонусы','Пополнение и вывод','Вопросы и ответы','Контакты','О сайте','Подробнее','Разделы','Языки','Открыть 1win','Поддержка','С чего начать','Связанные страницы','К содержанию','Меню']};
const languageTag=c=>c==='pt'?'pt-BR':c;
const ogLocale=c=>({ru:'ru_RU',pl:'pl_PL',en:'en_US',pt:'pt_BR',uk:'uk_UA',hi:'hi_IN',uz:'uz_UZ',kk:'kk_KZ',tg:'tg_TJ',de:'de_DE',it:'it_IT',es:'es_ES',tr:'tr_TR',az:'az_AZ',hy:'hy_AM','ro-MD':'ro_MD',fr:'fr_FR'}[c]);
const alts=slug=>all.map(c=>`<link rel="alternate" hreflang="${languageTag(c)}" href="${origin+href(c,slug)}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${origin+href('en',slug)}">`;
const picker=(c,slug,t)=>`<details class="site-language-picker"><summary aria-label="${esc(t.ui[13])}">${c==='pt'?'BR':c.toUpperCase()} <span class="picker-caret" aria-hidden="true"></span></summary><nav aria-label="${esc(t.ui[13])}">${all.map(l=>`<a href="${href(l,slug)}" lang="${languageTag(l)}" hreflang="${languageTag(l)}"${l===c?' aria-current="page"':''}>${esc(names[l])}</a>`).join('')}</nav></details>`;
const logo=c=>`<a class="logo" href="${href(c)}" aria-label="1win"><img src="/img/1win-logo.png" width="112" height="58" alt="1win"></a>`;
const link=(c,i,t)=>`<a href="${href(c,primary[i])}">${esc(t.ui[i])}</a>`;
const cta=(t,cls='btn btn-main')=>`<a class="${cls}" href="${site.aff}" rel="nofollow sponsored noopener" target="_blank">${esc(t.ui[2])}</a>`;
function header(c,slug,t){return `<header class="hdr"><div class="wrap hdr-in">${logo(c)}<nav class="nav" id="nav" aria-label="${esc(t.ui[19])}">${[0,1,3,4,5,6].map(i=>link(c,i,t)).join('')}</nav><div class="hdr-cta">${picker(c,slug,t)}${cta(t)}</div><button class="burger" type="button" aria-label="${esc(t.ui[19])}" aria-controls="nav" aria-expanded="false" onclick="var n=document.getElementById('nav');n.classList.toggle('open');this.setAttribute('aria-expanded',n.classList.contains('open'))"><span class="burger-lines" aria-hidden="true"><i></i><i></i><i></i></span></button></div></header>`;}
const footer=(c,t)=>`<footer class="ftr"><div class="wrap"><nav class="ftr-nav">${primary.map((_,i)=>link(c,i,t)).join('')}</nav><p class="ftr-copy">© 2026 1win329.ru</p></div></footer>`;
const stickyActions=t=>`<nav class="sticky-actions" aria-label="${esc(t.ui[19])}" data-sticky-actions><a class="sticky-login" href="${site.aff}" rel="nofollow sponsored noopener" target="_blank">${esc(t.ui[0])}</a><a class="sticky-register" href="${site.aff}" rel="nofollow sponsored noopener" target="_blank">${esc(t.ui[2])}</a></nav>`;
const faq=t=>`<h2>${esc(t.ui[8])}</h2>${t.faq.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}`;
const block=(c,t,i,full=false)=>`<section class="topic-section" id="topic-${slugs[i]}"><h2>${esc(t.topics[i][0])}</h2>${t.topics[i].slice(1).map(p=>`<p>${esc(p)}</p>`).join('')}${full?'':`<a class="topic-read" href="${href(c,slugs[i])}">${esc(t.ui[11])} →</a>`}</section>`;
const productVisuals=[['product-home.webp',0],['product-tablet.webp',5],['product-casino.webp',4],['product-app.webp',3],['product-registration.webp',2],['product-games.webp',4]];
const productGallery=(c,t)=>`<section class="product-showcase" aria-labelledby="product-visuals-${c}"><h2 id="product-visuals-${c}">${esc(t.ui[12])} 1win</h2><div class="product-grid">${productVisuals.map(([src,i])=>`<figure><a class="product-shot" href="${site.aff}" rel="nofollow sponsored noopener" target="_blank"><img src="/img/product/${src}" alt="${esc(t.topics[i][0])} — 1win" width="1600" height="1024" loading="lazy"></a><figcaption><a href="${href(c,slugs[i])}">${esc(t.topics[i][0])}</a></figcaption></figure>`).join('')}</div></section>`;
const side=(c,t)=>`<aside class="side"><div class="card"><strong>${esc(t.ui[12])}</strong>${primary.map((_,i)=>link(c,i,t)).join('')}</div><div class="card promo"><strong>1win</strong>${cta(t)}</div></aside>`;
const previewLogo=fs.readFileSync('img/1win-logo.png').toString('base64');
fs.mkdirSync(path.join(out,'img','locales'),{recursive:true});
function banner(c,t){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><linearGradient id="bg"><stop stop-color="#07122d"/><stop offset="1" stop-color="#124bcc"/></linearGradient></defs><rect width="1200" height="630" fill="url(#bg)"/><circle cx="1110" cy="90" r="230" fill="#00a6ff" opacity=".18"/><circle cx="1080" cy="610" r="300" fill="#00a6ff" opacity=".12"/><image href="data:image/png;base64,${previewLogo}" x="65" y="45" width="330" height="169"/><text x="68" y="300" fill="white" font-size="54" font-family="Noto Sans Devanagari,DejaVu Sans,Arial,sans-serif" font-weight="700">${esc(t.ui[4])} · ${esc(t.ui[5])}</text><text x="68" y="388" fill="#c9ddff" font-size="36" font-family="Noto Sans Devanagari,DejaVu Sans,Arial,sans-serif">${esc(t.ui[6])} · ${esc(t.ui[3])}</text><rect x="68" y="453" width="700" height="95" rx="28" fill="#ffe83a"/><text x="100" y="514" fill="#07122d" font-size="36" font-family="Noto Sans Devanagari,DejaVu Sans,Arial,sans-serif" font-weight="700">${esc(t.ui[2])}</text></svg>`;
 fs.writeFileSync(path.join(out,'img','locales',`${c}.svg`),svg);
}
function render(c,slug,t){
 const idx=slugs.indexOf(slug),home=slug==='/',special=primary.indexOf(slug);
 const pageH1=home?t.title:idx>=0?(t.h1s?.[idx]||t.topics[idx][0]):t.ui[special];
 const title=home?(t.seoHomeTitle||`${t.title} | ${names[c]}`):idx>=0?(t.seoTitles?.[idx]||`${t.topics[idx][0]} | 1win | ${names[c]}`):`${t.ui[special]} | 1win329.ru | ${names[c]}`;
 const description=home?t.lead:idx>=0?(t.seoDescriptions?.[idx]||t.topics[idx][1]):slug==='kontakty'?t.contact:slug==='o-proekte'?t.about:t.faq.map(([q])=>q).join(' ');
 const lead=home?t.lead:idx>=0?t.topics[idx][1]:slug==='kontakty'?t.contact:slug==='o-proekte'?t.about:t.lead;
 let body='';
 if(home)body=`<a class="banner" href="${site.aff}" rel="nofollow sponsored noopener" target="_blank"><img src="/img/locales/${c}.svg" alt="1win — ${esc(t.ui[4])}, ${esc(t.ui[5])}" width="1200" height="630"></a>`+productGallery(c,t)+slugs.map((_,i)=>block(c,t,i)+(i===2||i===5?`<p>${cta(t)}</p>`:'')).join('')+(t.homeExtra||'')+faq(t);
 else if(idx>=0){
  const related={0:[1,3],1:[0,3],2:[0,7],3:[0,2],4:[6,7],5:[6,7],6:[2,7],7:[2,0]}[idx];
  body=block(c,t,idx,true)+`<p>${cta(t)}</p><h2>${esc(t.ui[17])}</h2>`+related.map(i=>`<section><h3><a href="${href(c,slugs[i])}">${esc(t.topics[i][0])}</a></h3><p>${esc(t.topics[i][1])}</p><a href="${href(c,slugs[i])}">${esc(t.ui[11])} →</a></section>`).join('');
 }else if(slug==='faq')body=faq(t)+`<p>${cta(t)}</p>`;
 else body=`<h2>${esc(t.ui[special])}</h2><p>${esc(slug==='kontakty'?t.contact:t.about)}</p><p><a href="mailto:info@1win329.ru">info@1win329.ru</a></p><h2>${esc(t.ui[12])}</h2><ul>${primary.slice(0,9).map((_,i)=>`<li>${link(c,i,t)}</li>`).join('')}</ul>`;
 const canonical=origin+href(c,slug),schema=[{'@context':'https://schema.org','@type':'WebPage',name:title,description,url:canonical,inLanguage:languageTag(c),isPartOf:{'@type':'WebSite',name:'1win329.ru',url:origin+'/'} }];
 if(home||slug==='faq')schema.push({'@context':'https://schema.org','@type':'FAQPage',mainEntity:t.faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))});
 return `<!doctype html><html lang="${languageTag(c)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical}">${alts(slug)}<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical}"><meta property="og:type" content="website"><meta property="og:site_name" content="1win329.ru"><meta property="og:locale" content="${ogLocale(c)}">${all.filter(x=>x!==c).map(x=>`<meta property="og:locale:alternate" content="${ogLocale(x)}">`).join('')}<meta property="og:image" content="${origin}/img/locales/${c}.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(pageH1)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${origin}/img/locales/${c}.png"><meta name="twitter:image:alt" content="${esc(pageH1)}"><meta name="theme-color" content="#0b1230"><link rel="icon" href="/img/1win-logo.png" type="image/png"><link rel="stylesheet" href="/style.css?v=23">${verifications}<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script></head><body><a class="skip" href="#main">${esc(t.ui[18])}</a>${header(c,slug,t)}<main id="main"><section class="hero"><div class="wrap"><h1>${esc(pageH1)}</h1><p class="lead">${esc(lead)}</p><div class="hero-cta">${cta(t,'btn btn-main btn-lg')}<a class="btn btn-ghost btn-lg" href="#content">${esc(t.ui[11])}</a></div></div></section><div class="wrap grid"><article class="art" id="content">${body}</article>${side(c,t)}</div></main>${footer(c,t)}${stickyActions(t)}${scripts}<script src="/languages.js?v=23" defer></script></body></html>`;
}
for(const c of all){
 const t=c==='ru'?ru:locales[c];banner(c,t);
 if(c==='ru'){
  for(const p of site.pages){let file=path.join(out,p.slug==='/'?'':p.slug,'index.html'),html=fs.readFileSync(file,'utf8');html=html.replace(/<header\b[\s\S]*?<\/header>/,header(c,p.slug,t)).replace(/<footer\b[\s\S]*?<\/footer>/,footer(c,t));html=html.replace('<link rel="icon" href="/favicon.svg" type="image/svg+xml">','<link rel="icon" href="/img/1win-logo.png" type="image/png">');html=html.replace('</head>',alts(p.slug)+`${all.filter(x=>x!=='ru').map(x=>`<meta property="og:locale:alternate" content="${ogLocale(x)}">`).join('')}<meta property="og:image" content="${origin}/img/locales/ru.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(p.h1)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(p.title)}"><meta name="twitter:description" content="${esc(p.description)}"><meta name="twitter:image" content="${origin}/img/locales/ru.png"><meta name="twitter:image:alt" content="${esc(p.h1)}"></head>`);html=html.replace(/<p class="rg">[\s\S]*?<\/p>/g,'').replace(/<p class="crumbs">[\s\S]*?<\/p>/g,'');html=html.replace('</body>',stickyActions(t)+'<script src="/languages.js?v=23" defer></script></body>');fs.writeFileSync(file,html);urls.push(origin+href(c,p.slug));}
 }else{
  if(t.ui.length!==20||t.topics.length!==8||t.topics.some(a=>a.length<3))throw Error('Incomplete '+c);
  for(const slug of ['/',...primary]){let dir=path.join(out,c,slug==='/'?'':slug);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),render(c,slug,t));urls.push(origin+href(c,slug));}
 }
}
fs.writeFileSync(path.join(out,'languages.js'),`document.querySelectorAll('.site-language-picker a').forEach(function(a){a.addEventListener('click',function(){try{localStorage.setItem('1win329-language',a.hreflang)}catch(e){}})});document.addEventListener('click',function(e){document.querySelectorAll('.site-language-picker[open]').forEach(function(d){if(!d.contains(e.target))d.open=false})});document.addEventListener('keydown',function(e){if(e.key==='Escape')document.querySelectorAll('.site-language-picker[open]').forEach(function(d){d.open=false;d.querySelector('summary').focus()})});var s=document.querySelector('[data-sticky-actions]');if(s){var u=function(){s.classList.toggle('is-visible',window.scrollY>80)};u();addEventListener('scroll',u,{passive:true})}`);
const clarityId='z4hga74dmt';
const clarityTag=`<script type="text/javascript">(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");</script>`;
function finalizeHtml(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  if(entry.isDirectory())finalizeHtml(file);
  else if(entry.isFile()&&entry.name==='index.html'){
   let html=fs.readFileSync(file,'utf8').replaceAll('—','-').replaceAll('–','-');
   if(!html.includes('clarity.ms/tag/'))html=html.replace('</head>',clarityTag+'</head>');
   fs.writeFileSync(file,html);
  }
 }
}
finalizeHtml(out);
const lastmod=new Date().toISOString().slice(0,10);
fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>`<url><loc>${u}</loc><lastmod>${lastmod}</lastmod></url>`).join('')}</urlset>`);
for(const c of all)fs.writeFileSync(path.join(out,`sitemap-${c}.xml`),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.filter(u=>c==='ru'?!all.filter(x=>x!=='ru').some(x=>new URL(u).pathname.startsWith('/'+x+'/')):new URL(u).pathname.startsWith('/'+c+'/')).map(u=>`<url><loc>${u}</loc><lastmod>${lastmod}</lastmod></url>`).join('')}</urlset>`);
const llmsText=`# 1win329.ru

> Multilingual informational resource about the 1win platform: account access, login, working mirrors, registration, mobile application, casino, sports betting, bonuses, deposits, withdrawals and support.

## Main pages

- [Homepage](https://1win329.ru/)
- [1win login](https://1win329.ru/vhod/)
- [Current 1win mirror](https://1win329.ru/zerkalo/)
- [Registration](https://1win329.ru/registraciya/)
- [Download the 1win app](https://1win329.ru/skachat/)
- [1win casino](https://1win329.ru/casino/)
- [1win sports betting](https://1win329.ru/sport/)
- [Bonuses and promo offers](https://1win329.ru/bonus/)
- [Deposits and withdrawals](https://1win329.ru/vyvod/)
- [Frequently asked questions](https://1win329.ru/faq/)
- [Contacts](https://1win329.ru/kontakty/)
- [About this website](https://1win329.ru/o-proekte/)

## Localized editions

${all.map(c=>`- [${names[c]}](${origin+href(c)})`).join('\\n')}

## Content scope

The website contains separate localized pages for the main 1win search intents in 17 languages. Each edition covers access, login, mirrors, registration, application installation, casino, sports, bonuses, payments and frequently asked questions.

## Technical files

- [XML sitemap](https://1win329.ru/sitemap.xml)
- [Robots directives](https://1win329.ru/robots.txt)
`;
fs.writeFileSync(path.join(out,'llms.txt'),llmsText);
fs.writeFileSync(path.join(out,'BingSiteAuth.xml'),'<?xml version="1.0"?><users><user>0DE36A8DCEE7B75181435A6ED39F3AAC</user></users>');
console.log(`Localized ${urls.length} pages in ${all.length} languages`);

