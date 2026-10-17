import fs from 'node:fs';
import path from 'node:path';

// Editorial changes only: URLs, tracking, verification and executable scripts stay intact.
export function cleanCopy(value){
 let s=value;
 const phrases=[
 [/\bread the guide\b/gi,'Read more'],[/\ban independent guide\b/gi,'an independent website'],[/\bthis guide\b/gi,'this website'],[/\ba guide\b/gi,'information'],[/\bguides\b/gi,'pages'],[/\bguide\b/gi,'information'],
 [/независимый гид/giu,'независимый сайт'],[/гид по/giu,'информация о'],[/путеводитель по/giu,'информация о'],
 [/ein unabhängiger (?:Ratgeber|Wegweiser|Leitfaden)/giu,'eine unabhängige Website'],[/unabhängiger (?:Ratgeber|Wegweiser|Leitfaden)/giu,'unabhängige Informationen'],
 [/guia independente/giu,'site independente'],[/este guia/giu,'este site'],[/ler o guia/giu,'Saiba mais'],
 [/guía independiente/giu,'sitio independiente'],[/esta guía/giu,'esta página'],[/leer la guía/giu,'Más información'],
 [/ghid independent/giu,'site independent'],[/acest ghid/giu,'acest site'],[/citește ghidul/giu,'Află mai multe'],
 [/Ανεξάρτητος οδηγός/giu,'Ανεξάρτητος ιστότοπος'],[/ανεξάρτητος οδηγός/giu,'ανεξάρτητος ιστότοπος'],[/αυτός ο οδηγός/giu,'αυτός ο ιστότοπος'],[/Διάβασε τον οδηγό/giu,'Διάβασε περισσότερα'],
 ];
 for(const [re,to] of phrases)s=s.replace(re,to);
 const words=[
 [/(?<!\p{L})гид(?:а|у|ом|е|ы|ов|ам|ами|ах)?(?!\p{L})/giu,'сайт'],
 [/(?<!\p{L})путеводител(?:ь|я|ю|ем|е|и|ей|ям|ями|ях)(?!\p{L})/giu,'информация'],
 [/(?<!\p{L})(?:Ratgeber|Leitfaden|Wegweiser)(?!\p{L})/giu,'Informationen'],
 [/(?<!\p{L})guia(?:s)?(?!\p{L})/giu,'informações'],
 [/(?<!\p{L})guía(?:s)?(?!\p{L})/giu,'información'],
 [/(?<!\p{L})ghid(?:ul|ului|uri|urile|urilor)?(?!\p{L})/giu,'informații'],
 [/(?<!\p{L})(?:οδηγός|οδηγό|οδηγού|οδηγοί|οδηγούς|οδηγών)(?!\p{L})/giu,'πληροφορίες'],
 ];
 for(const [re,to] of words)s=s.replace(re,to);
 return s;
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name)):[path.join(p,e.name)]);
export function updateSearchCopy({out,brand}){
 const oneHome={ru:'1win казино — вход и регистрация',en:'1win Casino — Login and Registration',de:'1win Casino — Login und Registrierung',pt:'1win cassino — acesso e cadastro',es:'1win casino — acceso y registro',ro:'1win casino — autentificare și înregistrare',el:'1win καζίνο — σύνδεση και εγγραφή'};
 let changed=0;
 for(const file of walk(out).filter(f=>f.endsWith('.html'))){
  const before=fs.readFileSync(file,'utf8');let h=before;
  const rel=path.relative(out,file).replaceAll(path.sep,'/');
  const lang=(h.match(/<html[^>]*\blang=["']([^"']+)/i)?.[1]||'ru').split('-')[0];
  const home=rel==='index.html'||(/^[^/]+\/index\.html$/.test(rel)&&new Set(['en','de','pt','es','ro','el','ro-md','md','it','ar','hi','uz','tr','fr','az','uk','ua','kk','tg']).has(rel.split('/')[0]));
  const heading=home?(brand==='Betano'&&lang==='ru'?'Betano официальный сайт':brand==='1win'?oneHome[lang]:null):null;
  const title=heading?(brand==='Betano'?'Betano официальный сайт — вход и регистрация':heading):null;
  const description=home&&lang==='ru'?(brand==='Betano'?'Betano официальный сайт: вход в аккаунт, регистрация, казино и приложение. Информация о версиях Betano, доступности и условиях использования.':brand==='1win'?'1win казино: вход в аккаунт, регистрация, приложение и условия предложений. Информация о функциях платформы и использовании личного кабинета.':null):null;
  const scripts=[];
  h=h.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,script=>{
   let result=script;
   if(/type=["']application\/ld\+json["']/i.test(script)){
    const open=script.match(/^<script[^>]*>/i)[0];const body=script.slice(open.length,-9);
    const visit=(v,key='')=>typeof v==='string'?(['url','@id','item','image','logo','contentUrl'].includes(key)?v:cleanCopy(v)):Array.isArray(v)?v.map(x=>visit(x)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,heading&&k==='name'&&v['@type']==='WebPage'?heading:visit(x,k)])):v;
    result=open+JSON.stringify(visit(JSON.parse(body))).replaceAll('<','\\u003c')+'</script>';
   }
   scripts.push(result);return '<!--editorial-script-'+(scripts.length-1)+'-->';
  });
  h=h.replace(/(<[^>]+>)|([^<]+)/g,(all,tag,text)=>tag?tag.replace(/\b(content|alt|aria-label)=(['"])(.*?)\2/gi,(m,a,q,v)=>a+'='+q+(/^https?:\/\//i.test(v)?v:cleanCopy(v))+q):cleanCopy(text));
  if(heading){
   h=h.replace(/<h1\b([^>]*)>[\s\S]*?<\/h1>/i,'<h1$1>'+esc(heading)+'</h1>');
   h=h.replace(/<title>[\s\S]*?<\/title>/i,'<title>'+esc(title)+'</title>');
   h=h.replace(/<meta\b[^>]*(?:property|name)=["'](?:og:title|twitter:title)["'][^>]*>/gi,m=>m.replace(/content=(['"])[\s\S]*?\1/i,'content="'+esc(title)+'"'));
  }
  if(description)h=h.replace(/<meta\b[^>]*(?:property|name)=["'](?:description|og:description|twitter:description)["'][^>]*>/gi,m=>m.replace(/content=(['"])[\s\S]*?\1/i,'content="'+esc(description)+'"'));
  h=h.replace(/<!--editorial-script-(\d+)-->/g,(_,i)=>scripts[+i]);
  if(h!==before){fs.writeFileSync(file,h);changed++;}
 }
 console.log('Updated search copy on '+changed+' HTML pages');
}
