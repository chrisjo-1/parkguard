import urllib.request,re,http.cookiejar
cj=http.cookiejar.CookieJar();op=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
op.addheaders=[('User-Agent','ParkguardDataBot/0.1 (+https://github.com/chrisjo-1/parkguard)')]
def get(u,data=None,t=120,h={}):
    try:
        r=op.open(urllib.request.Request(u,data=data,headers=h),timeout=t);b=r.read();print('OK',r.status,u,len(b),r.headers.get('content-type'),flush=True);return b.decode('utf8','ignore')
    except Exception as e: print('ERR',u,repr(e)[:200],flush=True);return ''
print(get('https://www.data.go.kr/js/biz/mvc/std/std-download-manager.js')[:9000])
s=get('https://www.data.go.kr/data/15028200/standard.do')
i=s.find('let stdDownloadManager');print('PAGE',re.sub(r'\n\s*\n+','\n',s[max(0,i-1500):i+3500]))
for u in ['https://data.seoul.go.kr/dataList/OA-20494/S/1/datasetView.do']:
    s=get(u)
    i=s.find('datafile.seoul.go.kr');print('FILE',re.sub(r'\n\s*\n+','\n',s[max(0,i-900):i+900]))
    i=s.find('name="infSeq" value="2"');print('FORM',re.sub(r'\n\s*\n+','\n',s[max(0,i-1500):i+900]))
    for m in re.finditer(r'(?:src|action|url)\s*[=:]\s*["\'][^"\']*(?:sheet|Sheet|csv|Csv|CSV)[^"\']*["\']',s): print('  R|',m.group(0)[:200])
