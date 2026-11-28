"""Study publicly linked Behance CDN assets; output derived study thumbnails and manifest, not original media."""
import json, pathlib, concurrent.futures, io, hashlib, time
import requests
from PIL import Image, ImageOps, ImageDraw
from urllib.parse import urlparse
root=pathlib.Path('research-output');root.mkdir(exist_ok=True)
manifest=json.loads(pathlib.Path('research/behance-342/sources.json').read_text())
Image.MAX_IMAGE_PIXELS=80_000_000
def fetch(task):
    p,i,m=task
    url=m['asset']; result={'project':p['id'],'index':i,'url':url,'module':m.get('module')}
    if urlparse(url).hostname!='mir-s3-cdn-cf.behance.net' or p['id'] not in url:
        return result|{'error':'invalid provenance'},None,None
    try:
        with requests.get(url,timeout=(8,22),stream=True,headers={'User-Agent':'NexaPag reference study'}) as r:
            result['http']=r.status_code;r.raise_for_status()
            content=bytearray()
            for chunk in r.iter_content(65536):
                content.extend(chunk)
                if len(content)>32*1024*1024: raise ValueError('size cap')
        im=Image.open(io.BytesIO(content)); result.update(width=im.width,height=im.height,format=im.format,sha256=hashlib.sha256(content).hexdigest(),frames=getattr(im,'n_frames',1))
        strip=None
        if result['frames']>1:
            n=result['frames'];samples=sorted(set(round(j*(n-1)/7) for j in range(8))); strip=[]
            durations=[]
            for frame in range(n):
                im.seek(frame);durations.append(im.info.get('duration',0))
                if frame in samples:
                    f=im.convert('RGB');f.thumbnail((420,420));strip.append((frame,f.copy()))
            result['duration_ms']=sum(durations)
            im.seek(0)
        thumb=im.convert('RGB');thumb.thumbnail((1000,1400))
        return result,thumb,strip
    except Exception as e: return result|{'error':str(e)},None,None
tasks=[(p,i,m) for p in manifest for i,m in enumerate(p['modules'],1)]
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool: data=list(pool.map(fetch,tasks))
for p in manifest:
    items=[(r,im) for r,im,strip in data if r['project']==p['id']]
    for k in range(0,len(items),4):
        batch=items[k:k+4]; widths=660; heights=850
        board=Image.new('RGB',(widths*2,heights*2),(238,240,236));d=ImageDraw.Draw(board)
        for j,(r,im) in enumerate(batch):
            x=(j%2)*widths;y=(j//2)*heights
            d.text((x+12,y+8),f"{p['id']} / {r['index']:02} | "+str(r.get('width','?'))+' x '+str(r.get('height','?')),fill=(20,40,30))
            if im:
                t=im.copy();t.thumbnail((widths-24,heights-40));board.paste(t,(x+(widths-t.width)//2,y+32))
            else: d.text((x+12,y+40),str(r.get('error','missing'))[:85],fill=(150,30,30))
        board.save(root/f"{p['id']}-{k//4+1:02}.jpg",quality=86)
for r,im,strip in data:
    if strip:
        b=Image.new('RGB',(840,4*452),(240,241,237));d=ImageDraw.Draw(b)
        for j,(frame,f) in enumerate(strip):
            x=j%2*420;y=j//2*452;d.text((x+8,y+8),f'Frame {frame}',fill='black');b.paste(f,(x+(420-f.width)//2,y+28))
        b.save(root/f"{r['project']}-motion-{r['index']}.jpg",quality=85)
videos=[]
for p in manifest:
    for u in p['videos']:
        try:
            v=requests.get('https://vimeo.com/api/oembed.json',params={'url':u},timeout=15)
            j=v.json() if v.ok else {}
            videos.append({'project':p['id'],'url':u,'http':v.status_code,**{k:j.get(k) for k in ('title','author_name','duration','width','height','thumbnail_url')}})
        except Exception as e: videos.append({'project':p['id'],'url':u,'error':str(e)})
report={'assets':[r for r,_,_ in data],'videos':videos,'total':len(data),'success':sum(im is not None for _,im,_ in data)}
(root/'results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in report.items() if k not in ('assets','videos')}))
