"""불법주정차 단속 카메라 공개 자료를 내려받아 data/cctv/에 원본 그대로 저장한다.

- 전국: 공공데이터포털 전국무인교통단속카메라표준데이터 중 단속구분 4(불법주정차)
- 서울: 서울 열린데이터광장 OA-20471 서울시 불법주정차/전용차로 위반 단속 CCTV 위치정보
하나라도 못 받으면 실패로 끝나며, 저장소의 이전 자료가 그대로 유지된다.
"""
import csv, html, http.cookiejar, json, pathlib, re, sys, time, urllib.parse, urllib.request

OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / "cctv"
AGENT = "ParkguardDataBot/0.1 (+https://github.com/chrisjo-1/parkguard)"
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
opener.addheaders = [("User-Agent", AGENT)]


def get(url, form=None, referer=None):
    body = urllib.parse.urlencode(form).encode() if form else None
    for attempt in range(4):
        try:
            request = urllib.request.Request(url, data=body, headers={"Referer": referer} if referer else {})
            with opener.open(request, timeout=90) as response:
                return response.read()
        except Exception as error:
            print(f"  재시도 {attempt + 1}: {url[:90]} {error!r}"[:220], flush=True)
            time.sleep(10 * (attempt + 1))
    raise RuntimeError(f"내려받지 못함: {url}")


def fetch_national():
    pk, base = "15028200", "https://www.data.go.kr"
    page = f"{base}/data/{pk}/standard.do"
    header = json.loads(get(f"{base}/download/columList.json?pk={pk}&ext=CSV", referer=page))
    columns = {item["columCode"]: item["columNm"] for item in header["columList"]}
    total, size, rows = int(header["totalCount"]), 10000, []
    for number in range(1, -(-total // size) + 1):
        names = header["tableVO"]["colNmList"]
        query = [("colNmList", n) for n in (names if isinstance(names, list) else [names])]
        query += [("totalCount", total), ("svcTableNm", header["tableVO"]["svcTableNm"]), ("perPage", size), ("page", number)]
        rows += json.loads(get(f"{base}/download/standard.json?publicDataPk={pk}&{urllib.parse.urlencode(query)}", referer=page))
        time.sleep(1)
    kind = next(code for code, name in columns.items() if name == "단속구분")
    parking = [row for row in rows if str(row.get(kind) or "").strip().lstrip("0") == "4"]
    print(f"전국 {len(rows)}/{total}행, 불법주정차 {len(parking)}행", flush=True)
    if len(rows) < total * 0.95 or not parking:
        raise RuntimeError("전국 자료가 불완전함")
    with open(OUT / "national.csv", "w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        writer.writerow(columns.values())
        writer.writerows([[("" if row.get(code) is None else row[code]) for code in columns] for row in parking])


def fetch_seoul(number):
    dataset = f"OA-{number}"
    view = f"https://data.seoul.go.kr/dataList/sheetView.do?infId={dataset}&srvType=S&serviceKind=1"
    page = get(view).decode("utf-8", "ignore")
    start = page.index("frmSheet")
    block = page[start:page.index("</form>", start)]
    form = {}
    for tag in re.findall(r"<input[^>]*>", block):
        name = re.search(r'name="([^"]*)"', tag)
        value = re.search(r'value="([^"]*)"', tag)
        if name:
            form[name.group(1)] = html.unescape(value.group(1)) if value else ""
    data = get("https://datafile.seoul.go.kr/bigfile/iot/sheet/csv/download.do", form=form, referer=view)
    try:
        text = data.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = data.decode("cp949", "replace")
    lines = text.splitlines()
    print(f"{dataset} {len(lines) - 1}행 {lines[0][:200] if lines else ''}", flush=True)
    if len(lines) < 2 or "<html" in text[:500].lower():
        print("  양식", form)
        raise RuntimeError("CSV가 아님")
    (OUT / f"seoul-{number}.csv").write_text(text.replace("\r\n", "\n"), encoding="utf-8")


def seoul_updated_on():
    """서울 자료에는 행별 기준일이 없어, 자료 안내 화면의 '데이터 갱신일'을 기준일로 쓴다."""
    page = get("https://data.seoul.go.kr/dataList/OA-20471/S/1/datasetView.do").decode("utf-8", "ignore")
    text = re.sub(r"<[^>]*>|\s+", " ", page)
    found = re.search(r"데이터 갱신일\s*(\d{4})\.(\d{2})\.(\d{2})", text)
    return "-".join(found.groups()) if found else None


OUT.mkdir(parents=True, exist_ok=True)
# OA-20471은 시 전체 자료로 25개 자치구 자료를 모두 포함한다.
fetch_seoul(20471)
meta = {"seoulUpdatedOn": seoul_updated_on()}
print(meta)
fetch_national()
(OUT / "meta.json").write_text(json.dumps(meta), encoding="utf-8")
