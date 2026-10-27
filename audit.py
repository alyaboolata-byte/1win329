from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit,unquote
import xml.etree.ElementTree as ET,json,re
root=Path('dist'); errors=[]; counts={}; expected={'ru','pl','en','pt-BR','uk','hi','uz','kk','tg','de','it','es','tr','az','hy','ro-MD','fr'}
class Page(HTMLParser):
 def __init__(self):super().__init__();self.tags=[];self.text=[]
 def handle_starttag(self,tag,attrs):self.tags.append((tag,dict(attrs)))
 def handle_data(self,data):self.text.append(data)
urls=[e.text for e in ET.parse(root/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
for url in urls:
 p=urlsplit(url).path;f=root/p.lstrip('/')/'index.html';h=f.read_text();a=Page();a.feed(h)
 lang=next(d['lang'] for t,d in a.tags if t=='html');counts[lang]=counts.get(lang,0)+1
 if sum(t=='h1' for t,d in a.tags)!=1: errors.append([p,'h1'])
 canon=[d.get('href') for t,d in a.tags if t=='link' and d.get('rel')=='canonical']
 if canon!=[url]:errors.append([p,'canonical',canon])
 alts=[d for t,d in a.tags if t=='link' and d.get('rel')=='alternate']; codes={d.get('hreflang') for d in alts}
 if codes!=expected|{'x-default'} or len(alts)!=18: errors.append([p,'hreflang'])
 if len([d for t,d in a.tags if t=='a' and d.get('hreflang') in expected])!=17:errors.append([p,'language menu'])
 for t,d in a.tags:
  for attr in (['href'] if t in ['a','link'] else ['src'] if t in ['img','script'] else []):
   v=d.get(attr,'');u=urlsplit(v)
   if u.scheme and u.netloc!='1win329.ru' or v.startswith(('mailto:','data:')):continue
   local=unquote(u.path)
   if not local:continue
   dest=root/local.lstrip('/')
   if local.endswith('/'):dest/='index.html'
   if not dest.exists():errors.append([p,'missing',v])
 if 'class="logo"' not in h or '/img/1win-logo.png' not in h:errors.append([p,'logo'])
 for x in ['Главная','Азартные игры связаны с риском','независимый информационный','Мы не принимаем ставки','18+','ответственная игра','совершеннолетних','справочный характер','игра доступна только с 18 лет']:
  if x.casefold() in h.casefold(): errors.append([p,'unremoved disclaimer',x])
 if lang not in ['ru','uk','kk','tg']:
  visible=' '.join(a.text)
  # Language names deliberately include Cyrillic; test article rather than the picker.
  article=re.search(r'<article[^>]*>([\s\S]*?)</article>',h).group(1)
  if re.search(r'[А-Яа-яЁё]',article): errors.append([p,'Russian in article'])
result={'pages':len(urls),'languages':counts,'errors':errors};Path('audit-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps(result,ensure_ascii=False));assert not errors

