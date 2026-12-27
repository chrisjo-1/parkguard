import urllib.request,re,http.cookiejar,csv,io,collections
cj=http.cookiejar.CookieJar();op=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
op.addheaders=[('User-Agent','ParkguardDataBot/0.1 (+https://github.com/chrisjo-1/parkguard)')]
def get(u,data=None,t=240,h={}):
    try:
        r=op.open(urllib.request.Request(u,data=data,headers=h),timeout=t);b=r.read();print('OK',r.status,u,len(b),r.headers.get('content-type'),r.headers.get('content-disposition'),flush=True);return b
    except Exception as e: print('ERR',u,repr(e)[:200],flush=True)
P='https://www.data.go.kr/data/15028200/standard.do'
p=get(P)
if p:
    s=p.decode('utf8','ignore')
    for m in re.finditer(r'.*(?:ownload|fileDown).*',s): print('  H|',m.group(0).strip()[:240])
b=get('https://www.data.go.kr/download/15028200/standard.do?dataType=csv',h={'Referer':P})
if b:
    print(b[:200]); t=None
    for enc in('utf-8-sig','cp949'):
        try: t=b.decode(enc);break
        except UnicodeDecodeError: pass
    if t and '단속구분' in t[:1000]:
        rows=list(csv.DictReader(io.StringIO(t)));print('rows',len(rows),enc)
        print(collections.Counter(r['단속구분'] for r in rows))
        k=[r for r in rows if r['단속구분'].lstrip('0')=='4'];print('parking',len(k))
        print(collections.Counter(r['시도명'] for r in k));print(collections.Counter(r['시군구명'] for r in k if '서울' in r['시도명']))
s=get('https://data.seoul.go.kr/dataList/OA-20494/S/1/datasetView.do')
if s:
    for m in re.finditer(r'.*(?:infId|ownload|\.csv|infSeq|bigfile|OA-204\d\d).*',s.decode('utf8','ignore')): print('  S|',m.group(0).strip()[:240])
