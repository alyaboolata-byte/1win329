import fs from 'node:fs';
import path from 'node:path';

// Generated translations must inherit their own domain's layout and assets.
// No remote dependencies, URL changes, redirects or changes to source copy.
const out=process.argv[2]||'dist';
const root=fs.readFileSync(path.join(out,'index.html'),'utf8');
const origin=root.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1]?.replace(/\/$/,'');
if(!origin)throw Error('Missing native canonical');
const host=new URL(origin).hostname;
const kind=host==='1win.ink'?'ink':host==='xn--1-dtbsu.net'?'vin':host==='1win329.ru'?'329':host==='betano.su'?'betano':'parimatch';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const decode=s=>{let previous;do{previous=s;s=s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>');}while(s!==previous);return s;};
const strip=s=>decode(s.replace(/<[^>]*>/g,'')).trim();
function element(html,pattern){
 const m=pattern.exec(html);if(!m)return '';
 const tag=m[0].match(/^<(\w+)/)[1],re=new RegExp('</?'+tag+'\\b[^>]*>','g');re.lastIndex=m.index;let depth=0,x;
 while((x=re.exec(html))){depth+=x[0][1]==='/'?-1:1;if(!depth)return html.slice(m.index,re.lastIndex);}
 throw Error('Unbalanced '+tag);
}
const inner=(html,value)=>html.replace(/^(<[^>]+>)[\s\S]*(<\/\w+>)$/,'$1'+value+'$2');
const nativeHeader=element(root,/<header\b[^>]*>/);
const nativeFooter=element(root,/<footer\b[^>]*>/);
const nativeHero=element(root,/<section\b[^>]*class="[^"]*\bhero\b[^\"]*"[^>]*>/);
if(!nativeHeader||!nativeFooter||!nativeHero)throw Error('Missing native layout');
const keys=['home','login','register','casino','sport','app','bonus','mirror','overview','payments','download','faq','sections','languages','open','read','notice','privacy','terms','responsible','contact','about','countries','help','football','basketball','games','markets','back','withdraw','verification','deposit','addresses','error','reviews'];
const rows={
 en:['Home','Login','Registration','Casino','Sports','Application','Bonuses','Mirror','Overview','Payments','Download','Frequently asked questions','Sections','Languages','Open platform','Read more','18+. Gambling involves financial risk.','Privacy','Terms of use','Responsible gaming','Contact','About','Countries','Need help?','Football','Basketball','Games','Markets','Back to top','Withdrawal','Verification','Deposit','Addresses','Access problems','Reviews'],
 de:['Startseite','Anmelden','Registrieren','Casino','Sport','App','Boni','Spiegeladresse','Überblick','Zahlungen','Herunterladen','Häufige Fragen','Bereiche','Sprachen','Plattform öffnen','Mehr erfahren','18+. Glücksspiel birgt finanzielle Risiken.','Datenschutz','Nutzungsbedingungen','Verantwortungsvolles Spielen','Kontakt','Über uns','Länder','Brauchst du Hilfe?','Fußball','Basketball','Spiele','Märkte','Nach oben','Auszahlung','Verifizierung','Einzahlung','Adressen','Zugangsprobleme','Bewertungen'],
 pt:['Início','Entrar','Cadastrar','Casino','Esportes','Aplicativo','Bônus','Endereço alternativo','Visão geral','Pagamentos','Baixar','Perguntas frequentes','Seções','Idiomas','Abrir plataforma','Saiba mais','18+. Jogos de azar envolvem risco de perdas financeiras.','Privacidade','Termos de uso','Jogo responsável','Contato','Sobre','Países','Precisa de ajuda?','Futebol','Basquete','Jogos','Mercados','Voltar ao topo','Saque','Verificação','Depósito','Endereços','Problemas de acesso','Avaliações'],
 es:['Inicio','Acceder','Registrarse','Casino','Deportes','Aplicación','Bonos','Dirección alternativa','Resumen','Pagos','Descargar','Preguntas frecuentes','Secciones','Idiomas','Abrir plataforma','Más información','18+. Los juegos de azar implican riesgo de pérdidas económicas.','Privacidad','Condiciones de uso','Juego responsable','Contacto','Acerca de','Países','¿Necesitas ayuda?','Fútbol','Baloncesto','Juegos','Mercados','Volver arriba','Retirada','Verificación','Depósito','Direcciones','Problemas de acceso','Opiniones'],
 ro:['Acasă','Autentificare','Înregistrare','Cazinou','Sport','Aplicație','Bonusuri','Adresă alternativă','Prezentare','Plăți','Descarcă','Întrebări frecvente','Secțiuni','Limbi','Deschide platforma','Află mai multe','18+. Jocurile de noroc implică riscul pierderilor financiare.','Confidențialitate','Condiții de utilizare','Joc responsabil','Contact','Despre','Țări','Ai nevoie de ajutor?','Fotbal','Baschet','Jocuri','Piețe','Înapoi sus','Retragere','Verificare','Depunere','Adrese','Probleme de acces','Recenzii'],
 el:['Αρχική','Σύνδεση','Εγγραφή','Καζίνο','Αθλητικά','Εφαρμογή','Μπόνους','Εναλλακτική διεύθυνση','Επισκόπηση','Πληρωμές','Λήψη','Συχνές ερωτήσεις','Ενότητες','Γλώσσες','Άνοιγμα πλατφόρμας','Περισσότερα','18+. Ο τζόγος ενέχει κίνδυνο οικονομικών απωλειών.','Απόρρητο','Όροι χρήσης','Υπεύθυνο παιχνίδι','Επικοινωνία','Σχετικά','Χώρες','Χρειάζεσαι βοήθεια;','Ποδόσφαιρο','Μπάσκετ','Παιχνίδια','Αγορές','Επιστροφή στην κορυφή','Ανάληψη','Επαλήθευση','Κατάθεση','Διευθύνσεις','Προβλήματα πρόσβασης','Αξιολογήσεις'],
 cs:['Úvod','Přihlášení','Registrace','Kasino','Sport','Aplikace','Bonusy','Alternativní adresa','Přehled','Platby','Stáhnout','Časté otázky','Sekce','Jazyky','Otevřít platformu','Více informací','18+. Hazardní hry přinášejí riziko finančních ztrát.','Soukromí','Podmínky používání','Zodpovědné hraní','Kontakt','O webu','Země','Potřebuješ pomoc?','Fotbal','Basketbal','Hry','Trhy','Zpět nahoru','Výběr','Ověření','Vklad','Adresy','Problémy s přístupem','Recenze']
};
const names={ru:'Русский',en:'English',de:'Deutsch',pt:'Português',es:'Español',ro:'Română',el:'Ελληνικά',cs:'Čeština',it:'Italiano',ar:'العربية',hi:'हिन्दी',uz:'O‘zbekcha',tr:'Türkçe',fr:'Français',az:'Azərbaycanca',uk:'Українська',kk:'Қазақша',tg:'Тоҷикӣ'};
const routeKeys={'/':'home',vhod:'login',login:'login',access:'login',registration:'register',registraciya:'register',kazino:'casino',casino:'casino',sport:'sport',sports:'sport',prilozhenie:'app',mobile:'app',skachat:'download',bonus:'bonus',bonusy:'bonus',promokody:'bonus',zerkalo:'mirror',overview:'overview',obzor:'overview',payments:'payments','vyvod-deneg':'withdraw',vyvod:'withdraw',faq:'faq',privacy:'privacy',terms:'terms','responsible-gambling':'responsible',kontakty:'contact','o-proekte':'about',strany:'countries',football:'football',basketball:'basketball',games:'games',markets:'markets',verifikaciya:'verification',popolnenie:'deposit',adresa:'addresses','ne-rabotaet':'error',otzyvy:'reviews'};
const words={'Главная':'home','Вход':'login','Регистрация':'register','Казино':'casino','Казино и игры':'casino','Спорт':'sport','Приложение':'app','Бонусы':'bonus','Промокод':'bonus','Промокоды':'bonus','Зеркало':'mirror','Обзор':'overview','Доступ':'login','Платежи':'payments','Мобильная версия':'app','Скачать':'download','FAQ':'faq','Вопросы и ответы':'faq','Ответы на частые вопросы':'faq','Разделы':'sections','Разделы сайта':'sections','Информация':'about','Языки':'languages','Выбрать язык':'languages','Открыть платформу':'open','Перейти на платформу':'open','Перейти в Париматч':'open','Подробнее':'read','Конфиденциальность':'privacy','Условия использования':'terms','Ответственная игра':'responsible','Ответственное участие':'responsible','Контакты':'contact','О проекте':'about','Страны':'countries','Нужна помощь?':'help','Футбол':'football','Баскетбол':'basketball','Игры':'games','Маркеты':'markets','Наверх':'back','Вывод средств':'withdraw','Верификация':'verification','Пополнение':'deposit','Адреса':'addresses','Не работает':'error','Отзывы':'reviews'};
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.name==='index.html'?[path.join(dir,e.name)]:[]);
const allFiles=walk(out);
const targets=allFiles.filter(f=>{const h=fs.readFileSync(f,'utf8');return h.includes('localized-home-generator')||h.includes('href="/czech.css"');});
function translate(fragment,t,code,current){
 let html=fragment.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g,(full,attrs,content)=>{
  const href=attrs.match(/\bhref="([^"]+)"/)?.[1];if(!href)return full;if(/\b(?:brand|logo)\b/.test(attrs))return full.replace(/href="[^"]+"/,'href="/'+code+'/"');
  const value=strip(content).replace(/^1win\s+/,'');
  if(names[value]||Object.values(names).includes(value))return full;
  const parsed=new URL(decode(href),origin),last=parsed.hash?parsed.hash.slice(1):parsed.pathname.split('/').filter(Boolean).at(-1)||'/';
  const key=words[value]||(parsed.origin===origin?routeKeys[last]:null);
  if(value==='Казахстан'||value==='Таджикистан')return full.replace(content,value==='Казахстан'?(code==='cs'?'Kazachstán':'Kazakhstan'):(code==='cs'?'Tádžikistán':'Tajikistan'));
  if(!key)return parsed.origin===origin&&parsed.hash?full.replace(/href="[^"]+"/,'href="'+current+'#content"'):full;
  let next=href;
  if(parsed.origin===origin&&!parsed.hash){const p=parsed.pathname==='/'?'':parsed.pathname.replace(/^\//,'');const localized=path.join(out,code,p,'index.html');if(fs.existsSync(localized))next='/'+code+'/'+p;else next=current+(key==='home'?'':'#content');}
  if(parsed.hash&&parsed.origin===origin)next=current+'#content';
  if(parsed.origin===origin&&next===current+'#content'){const group=key==='bonus'||key==='payments'||key==='withdraw'||key==='deposit'?2:key==='sport'||key==='casino'||key==='football'||key==='basketball'||key==='games'||key==='app'||key==='markets'?1:0;next=current+'#locale-topic-'+group;}
  if(parsed.origin===origin&&kind==='ink'&&code==='cs'&&parsed.hash){const slug={app:'prilozhenie',about:'obzor',sport:'football',casino:'obzor'}[key];if(slug&&fs.existsSync(path.join(out,'cs',slug,'index.html')))next='/cs/'+slug+'/';}
  return '<a'+attrs.replace(/\bhref="[^"]+"/,'href="'+esc(next)+'"')+'>'+esc(t[key])+'</a>';
 });
 html=html.replace(/>([^<>]+)</g,(full,value)=>{const s=strip(value),key=words[s];if(key)return '>'+esc(t[key])+'<';if(/[А-Яа-яЁё]/.test(s)&&s!=='Русский'&&s!=='Українська'&&s!=='Қазақша'&&s!=='Тоҷикӣ')return '>'+esc(s.startsWith('©')?'© '+new Date().getFullYear()+' '+host:s.includes('18+')||/Азарт|риско/.test(s)?t.notice:'')+'<';return full;});
 html=html.replace(/aria-label="[^"]*[А-Яа-я][^"]*"/g,'aria-label="'+esc(t.sections)+'"');
 return html;
}
const pickerCss=`.native-locale-picker{position:relative;margin-left:auto;display:inline-block;z-index:110}.native-locale-picker summary{list-style:none;cursor:pointer;min-height:44px;padding:10px 16px;border:1px solid currentColor;border-radius:12px;font-weight:700}.native-locale-picker summary::-webkit-details-marker{display:none}.native-locale-picker>div{position:absolute;right:0;top:calc(100% + 8px);min-width:230px;max-width:calc(100vw - 32px);max-height:65dvh;overflow:auto;background:#111b30;color:#f1f5ff;border:1px solid #405371;border-radius:14px;padding:10px;box-shadow:0 18px 45px #0005}.native-locale-picker>div a{display:block;padding:10px 12px;text-decoration:none;color:inherit}.native-locale-picker>div a:hover,.native-locale-picker [aria-current]{background:#244268;border-radius:8px}`;
let count=0;
for(const file of targets){
 const old=fs.readFileSync(file,'utf8'),code=old.match(/<html[^>]*lang="([^"]+)"/)?.[1],row=rows[code];if(!row)throw Error('Missing UI '+code);
 const t=Object.fromEntries(keys.map((k,i)=>[k,row[i]]));
 const rel=path.relative(out,path.dirname(file)).replaceAll(path.sep,'/'),current='/'+rel+'/';
 const title=old.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1],main=element(old,/<main\b[^>]*>/);
 const lead=main.match(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/)?.[1];
 const content=element(old,/<article\b[^>]*>/)||[...main.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)].map(m=>m[0]).join('');
 if(!title||!lead||!content)throw Error('Incomplete translated page '+file);
 const canonical=old.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1];
 let family=[...old.matchAll(/<link\b[^>]*rel="alternate"[^>]*>/g)].map(m=>{const a=m[0];return [a.match(/hreflang="([^"]+)"/)?.[1],a.match(/href="([^"]+)"/)?.[1]];}).filter(([c,u])=>c&&c!=='x-default'&&u);
 family=[...new Map(family.map(pair=>[decode(pair[1]),pair])).values()];
 const links=family.map(([c,u])=>'<a href="'+esc(decode(u))+'" lang="'+c+'" hreflang="'+c+'"'+(c===code?' aria-current="page"':'')+'>'+esc(names[c.split('-')[0]]||c)+'</a>').join('');
 let header=translate(nativeHeader,t,code,current);
 const existingPicker=element(header,/<details\b[^>]*class="seo-language-picker"[^>]*>/);
 if(existingPicker){const list=element(existingPicker,/<nav\b[^>]*>/);let picker=existingPicker.replace(list,inner(list,links)).replace(/<summary\b[^>]*>[\s\S]*?<\/summary>/,'<summary aria-label="'+esc(t.languages)+'">'+code.toUpperCase()+' <span aria-hidden="true">⌄</span></summary>');header=header.replace(existingPicker,picker);}
 const panel=element(header,/<div\b[^>]*class="(?:language-list|drop-grid|language-panel)"[^>]*>/);
 if(panel){header=header.replace(panel,inner(panel,links));const details=element(header,/<details\b[^>]*class="[^"]*(?:language|langs)[^"]*"[^>]*>/);if(details)header=header.replace(details,details.replace(/<summary\b[^>]*>[\s\S]*?<\/summary>/,'<summary aria-label="'+esc(t.languages)+'">'+code.toUpperCase()+' <span aria-hidden="true">⌄</span></summary>'));}
 else if(!existingPicker){const langs=element(header,/<div\b[^>]*class="langs"[^>]*>/);const picker='<details class="native-locale-picker"><summary>'+code.toUpperCase()+' <span aria-hidden="true">⌄</span></summary><div>'+links+'</div></details>';header=langs?header.replace(langs,picker):header.includes('<button class="burger"')?header.replace('<button class="burger"',picker+'<button class="burger"'):header.replace('</header>',picker+'</header>');}
 header=header.replaceAll('>'+esc(t.faq)+'</a>','>FAQ</a>');
 let footer=translate(nativeFooter,t,code,current);
 const footerLang=element(footer,/<nav\b[^>]*class="(?:footer-languages|footer-langs)"[^>]*>/)||element(footer,/<div\b[^>]*class="footer-langs"[^>]*>/);
 if(footerLang)footer=footer.replace(footerLang,inner(footerLang,links));
 let hero=nativeHero;
 const aff=decode(root.match(/<a\b(?=[^>]*rel="[^"]*sponsored)[^>]*href="([^"]+)"/)?.[1]||root.match(/<a\b[^>]*href="([^"]+)"[^>]*rel="[^"]*sponsored/)?.[1]||'');
 if(!aff.startsWith('https:'))throw Error('Missing native affiliate link');
 const btn=kind==='vin'?'button':kind==='ink'?'btn primary':'btn btn-main btn-lg';
 const actions='<div class="'+(kind==='vin'?'hero-actions':kind==='ink'?'actions':'hero-cta')+'"><a class="'+btn+'" href="'+esc(aff)+'" rel="sponsored nofollow noopener" target="_blank">'+esc(t.register)+'</a><a class="'+(kind==='vin'?'button ghost':kind==='ink'?'btn secondary':'btn btn-ghost btn-lg')+'" href="#content">'+esc(t.read)+'</a></div>';
 const copy='<h1>'+title+'</h1><p class="lead">'+lead+'</p>'+actions+'<p class="'+(kind==='vin'?'hero-note':'rg')+'">'+esc(t.notice)+'</p>';
 if(kind==='vin'){const box=element(hero,/<div\b[^>]*class="shell hero-inner"[^>]*>/);hero=hero.replace(box,inner(box,copy));}
 else if(kind==='ink')hero=inner(hero,copy);
 else if(kind==='betano'){const box=element(hero,/<div\b[^>]*class="hero-copy"[^>]*>/);hero=hero.replace(box,inner(box,copy));hero=translate(hero,t,code,current);}
 else if(kind==='parimatch'){const box=element(hero,/<div\b[^>]*class="hero-copy"[^>]*>/);if(box)hero=hero.replace(box,inner(box,copy));else {const wrap=element(hero,/<div\b[^>]*class="wrap[^\"]*"[^>]*>/);hero=hero.replace(wrap,inner(wrap,copy));}}
 else hero=inner(hero,'<div class="wrap">'+copy+'</div>');
 let article=content.startsWith('<article')?content.replace(/^<article[^>]*>/,'').replace(/<\/article>$/,''):content;
 let topicIndex=0;article=article.replace(/<section\b([^>]*)>/g,(full,attrs)=>'<section'+attrs.replace(/\s+id="[^"]*"/,'')+' id="locale-topic-'+(topicIndex++)+'">');
 const bodyClass=root.match(/<body\b([^>]*)>/)?.[1]||'';
 let head=old.match(/<head>([\s\S]*?)<\/head>/)?.[1]||'';
 head=head.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g,'').replace(/<link\b(?=[^>]*rel="stylesheet")[^>]*>/g,'').replace(/<meta\b[^>]*name="localized-home-generator"[^>]*>/g,'');
 const nativeAssets=[...root.matchAll(/<link\b[^>]*>/g)].filter(m=>/rel="(?:stylesheet|icon|apple-touch-icon)"/.test(m[0])).map(m=>m[0]).join('');
 head=head.replace(/<link\b(?=[^>]*rel="(?:icon|apple-touch-icon)")[^>]*>/g,'')+nativeAssets;
 // Retain translated metadata, verification and canonical; inherit native social image.
 const og=root.match(/<meta\b[^>]*property="og:image"[^>]*>/)?.[0];if(og&&!head.includes('property="og:image"'))head+=og;
 head+=[...root.matchAll(/<meta\b[^>]*>/g)].filter(m=>/name="(?:google-site-verification|yandex-verification|msvalidate\.01|seznam-wmt)"/.test(m[0])&&!head.includes(m[0])).map(m=>m[0]).join('');
 head+='<meta name="native-locale-layout" content="2026-10-22"><style>'+css(kind)+'</style>';
 const scripts=[...root.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/g)].filter(m=>!m[0].includes('application/ld+json')).map(m=>m[0]).join('');
 const prefix=kind==='vin'?'<div class="notice"><span>18+</span>'+esc(t.notice.replace(/^18\+\.\s*/,''))+'</div>':kind==='ink'?'<div class="topbar"><div class="wrap topbar-inner">'+esc(t.notice)+'</div></div>':'';
 let bonus='';
 if(kind==='ink'){
  bonus=element(root,/<section\b[^>]*class="new-bonus"[^>]*>/);
  const bonusLabels={en:['Welcome bonus','Promo code','Copy','Copied','Bonus terms','up to 2500 $ + 70 FS'],de:['Willkommensbonus','Aktionscode','Kopieren','Kopiert','Bonusbedingungen','bis zu 2500 $ + 70 FS'],pt:['Bônus de boas-vindas','Código promocional','Copiar','Copiado','Condições do bônus','até 2500 $ + 70 FS'],es:['Bono de bienvenida','Código promocional','Copiar','Copiado','Condiciones del bono','hasta 2500 $ + 70 FS'],ro:['Bonus de bun venit','Cod promoțional','Copiază','Copiat','Condițiile bonusului','până la 2500 $ + 70 FS'],el:['Μπόνους καλωσορίσματος','Κωδικός προσφοράς','Αντιγραφή','Αντιγράφηκε','Όροι μπόνους','έως 2500 $ + 70 FS'],cs:['Uvítací bonus','Promo kód','Kopírovat','Zkopírováno','Podmínky bonusu','až 2500 $ + 70 FS']}[code];
  ['Приветственный бонус','Промокод','Скопировать','Скопировано','Проверить актуальные условия','до 2500 $ + 70 FS'].forEach((word,i)=>{bonus=bonus.replaceAll(word,bonusLabels[i]);});
  bonus=bonus.replace(/aria-label="[^"]*[А-Яа-я][^"]*"/g,'aria-label="1win"');
  bonus=bonus.replace('href="/bonusy/"','href="'+(fs.existsSync(path.join(out,code,'bonusy/index.html'))?'/'+code+'/bonusy/':current+'#content')+'"');
 }
 const mainOut=kind==='ink'?'<main id="main" class="wrap">'+hero+bonus+'<article id="content" class="native-locale-content">'+article+'</article></main>':'<main id="main">'+hero+'<div class="'+(kind==='vin'?'shell':'wrap')+'"><article id="content" class="native-locale-content art">'+article+'</article></div></main>';
 let html='<!doctype html><html lang="'+code+'"><head>'+head+'</head><body'+bodyClass+'>'+prefix+header+mainOut+footer+scripts+'</body></html>';
 html=html.replace(/alt="[^"]*[А-Яа-я][^"]*"/g,'alt="'+(kind==='parimatch'?'Parimatch':kind==='betano'?'Betano':'1win')+'"');
 html=html.replace(/href="([^"]+)"/g,(full,href)=>'href="'+esc(decode(href))+'"').replace(/(<span class="age-badge">18\+<\/span>)18\+\.\s*/g,'$1');
 const definedIds=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 html=html.replace(/alt="[^"]*[А-Яа-я][^"]*"/g,'alt="'+(kind==='parimatch'?'Parimatch':kind==='betano'?'Betano':'1win')+'"');
 html=html.replace(/href="([^"]*#)([^"]+)"/g,(full,start,id)=>definedIds.has(id)||!start.startsWith(current+'#')?full:'href="'+current+'#content"');
 if(!html.includes('href="'+canonical+'"')||(html.match(/<h1\b/g)||[]).length!==1||html.includes('/czech.css')||html.includes('locale-page'))throw Error('Layout invariant failed '+file);
 fs.writeFileSync(file,html);count++;
}
// Eliminate standalone language bars injected by legacy generators.
for(const file of allFiles){let html=fs.readFileSync(file,'utf8');const bar=element(html,/<nav\b[^>]*class="locale-extra"[^>]*>/);if(bar){const old=bar;html=html.replace(old,'');const links=old.replace(/^<nav[^>]*>/,'').replace(/<\/nav>$/,'');const panel=element(html,/<div\b[^>]*class="(?:language-list|drop-grid|language-panel)"[^>]*>/);if(panel){const additions=[...links.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(m=>m[0]).filter(a=>!panel.includes(a.match(/href="([^"]+)"/)?.[1]||' ')).join('');html=html.replace(panel,inner(panel,panel.replace(/^<div[^>]*>/,'').replace(/<\/div>$/,'')+additions));}else if(!targets.includes(file)){const header=element(html,/<header\b[^>]*>/);html=html.replace(header,header.replace('</header>','<details class="native-locale-picker"><summary>RU ⌄</summary><div>'+links+'</div></details></header>'));html=html.replace('</head>','<style>'+pickerCss+'</style></head>');}fs.writeFileSync(file,html);}}
// Every locale uses the same native option markup, including legacy injections.
for(const file of allFiles){
 let html=fs.readFileSync(file,'utf8');
 const code=html.match(/<html[^>]*lang="([^"]+)"/)?.[1];
 for(const cls of ['language-panel','langs','drop-grid','language-list']){
  const panel=element(html,new RegExp('<div\\b[^>]*class="'+cls+'"[^>]*>'));if(!panel)continue;
  const options=[...panel.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].filter(m=>/\b(?:hreflang|lang)="/.test(m[1]));if(!options.length)continue;
  const seen=new Set();const links=options.map(m=>{
   const c=m[1].match(/\b(?:hreflang|lang)="([^"]+)"/)?.[1];if(seen.has(c))return '';seen.add(c);
   const href=m[1].match(/\bhref="([^"]+)"/)?.[1];if(!href)return '';
   const active=c===code,short=c.toUpperCase(),name=names[c]||c;
   let body=esc(name),attrs='';
   if(cls==='language-panel'){attrs=' data-lang="'+c+'"';body='<span>'+esc(name)+'</span><span class="lang-code">'+short+(active?' ✓':'')+'</span>';}
   if(cls==='langs'){attrs=active?' class="on"':'';body=short;}
   return '<a'+attrs+' href="'+href+'" lang="'+c+'" hreflang="'+c+'"'+(active?' aria-current="page"':'')+'>'+body+'</a>';
  }).join('');
  const heading=panel.match(/<p\b[^>]*>[\s\S]*?<\/p>/)?.[0]||'';
  html=html.replace(panel,inner(panel,heading+links));
 }
 if(html.includes('czech-language-link')||html.includes('Čeština · CS'))throw Error('Detached Czech option '+file);
 fs.writeFileSync(file,html);
}
console.log('Native locale layouts restored: '+count+' on '+host);

function css(kind){return pickerCss+(kind==='329'?'.hdr-in .nav{flex-wrap:nowrap}.hdr-in .nav a{white-space:nowrap}.hdr-in .nav{font-size:14px}@media(min-width:901px) and (max-width:1350px){.hdr-grab{display:none!important}}':'')+`.native-locale-content{max-width:100%;padding:40px 0 60px}.native-locale-content section{padding:24px 0;border-bottom:1px solid ${kind==='vin'?'#375372':'#94a3b844'}}.native-locale-content h2{font-size:clamp(24px,3vw,34px);line-height:1.25;margin:0 0 20px}.native-locale-content p{font-size:18px;line-height:1.75;max-width:880px;margin:0 0 18px}.native-locale-content details{padding:16px 0}.native-locale-content summary{cursor:pointer;font-weight:700}html{scroll-padding-top:110px}body{overflow-wrap:break-word}.language-list,.drop-grid,.language-panel{max-height:min(70dvh,560px);overflow:auto;overscroll-behavior:contain;z-index:100}.hero h1{overflow-wrap:anywhere}.hero .hero-cta,.hero .hero-actions,.hero .actions{flex-wrap:wrap}.native-locale-content .story-block p{color:inherit}@media(max-width:600px){.native-locale-content{padding-top:26px}.native-locale-content p{font-size:17px}.hero h1{font-size:clamp(30px,8vw,46px)}.native-locale-content h2{font-size:25px}}`;}

