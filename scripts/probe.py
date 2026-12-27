import urllib.request,re,http.cookiejar
cj=http.cookiejar.CookieJar();op=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
op.addheaders=[('User-Agent','ParkguardDataBot/0.1 (+https://github.com/chrisjo-1/parkguard)')]
def get(u,data=None,t=60,h={}):
    try:
        r=op.open(urllib.request.Request(u,data=data,headers=h),timeout=t);b=r.read();print('OK',r.status,u,len(b),r.headers.get('content-type'),flush=True);return b.decode('utf8','ignore')
    except Exception as e: print('ERR',u,repr(e)[:200],flush=True);return ''
j=get('https://www.data.go.kr/js/biz/mvc/std/std-download-manager.js');i=j.find('getHeader(type');print(j[-5200:])
s=get('https://data.seoul.go.kr/dataList/sheetView.do?infId=OA-20494&srvType=S&serviceKind=1')
for m in re.finditer(r'.*(?:csv|CSV|xcel|\.do).*',s): print('  V|',m.group(0).strip()[:260])
