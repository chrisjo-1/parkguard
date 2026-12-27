"""data/cctv/의 원본을 앱이 읽는 지역별 작은 JSON(public/cctv/)으로 바꾼다."""
import collections, csv, hashlib, json, math, pathlib, re, statistics

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE, TARGET = ROOT / "data" / "cctv", ROOT / "public" / "cctv"
INDEX = ROOT / "src" / "features" / "cctv" / "cctv-index.json"
CELLS_PER_DEGREE = 20  # 0.05도, 약 5.5km x 4.5km
MAX_NAMES_AT_POINT = 5
MAX_KM_FROM_REGION = 40


def clean(value):
    text = " ".join(str(value or "").split())
    return "" if text in {"null", "-", "없음", "미상", "0"} else text


def place_name(value):
    """'[역삼1-107] 강남파이낸스센터 주변'처럼 앞에 붙은 관리번호를 뗀다."""
    text = clean(value)
    return re.sub(r"^\[[^\]]*\]\s*", "", text) or text


def seoul_address(district, address):
    """원본 주소에는 시·구 이름이 빠진 행이 있어 자치구 값으로 채운다."""
    if not address:
        return ""
    rest = re.sub(r"^서울(특별시|시)?\s*", "", address)
    if district.endswith("구") and not re.match(r"\S+구\s", rest):
        rest = f"{district} {rest}"
    return f"서울특별시 {rest}"


def read(name):
    with open(SOURCE / name, encoding="utf-8", newline="") as file:
        return list(csv.DictReader(file))


meta = json.loads((SOURCE / "meta.json").read_text(encoding="utf-8"))
cameras, dropped = [], collections.Counter()


def add(region, name, address, lat, lng, zone, year, agency, phone, date, source):
    try:
        lat, lng = round(float(lat), 6), round(float(lng), 6)
    except ValueError:
        dropped["좌표 없음"] += 1
        return
    if not (33 <= lat <= 38.7 and 124.5 <= lng <= 131.9):
        dropped["국내 범위 밖"] += 1
        return
    cameras.append(dict(region=region, name=name or address or "이름 미등록 카메라", address=address, lat=lat, lng=lng, zone=zone, year=year, agency=(agency, phone, date, source)))


for row in read("seoul-20471.csv"):
    if row["현장구분"] != "불법주정차구역":  # 버스·자전거 전용차로 단속은 주정차 단속이 아니다.
        dropped["주정차 단속 아님"] += 1
        continue
    district, name, address = clean(row["자치구"]), place_name(row["단속지점명"]), clean(row["고정형CCTV지번주소"])
    agency = "서울특별시" if district in {"", "서울시"} else f"서울특별시 {district}"
    add(agency, name, seoul_address(district, address),
        row["위도"], row["경도"], "어린이보호구역" in name, None, agency, "", meta.get("seoulUpdatedOn") or "", "seoul")

for row in read("national.csv"):
    if row["시도명"].startswith("서울"):  # 서울은 25개 구가 모두 있는 서울시 자료를 쓴다.
        continue
    year = clean(row["설치연도"])
    add(f"{row['시도명']} {row['시군구명']}", place_name(row["설치장소"]), clean(row["소재지도로명주소"]) or clean(row["소재지지번주소"]),
        row["위도"], row["경도"], clean(row["보호구역구분"]).lstrip("0") == "2", int(year) if year.isdigit() and 1990 <= int(year) <= 2100 else None,
        clean(row["관리기관명"]), clean(row["관리기관전화번호"]), clean(row["데이터기준일자"]), "national")

# 서로 다른 장소가 같은 좌표에 몰려 있으면 주소 변환이 잘못된 값으로 보고 뺀다.
names_at = collections.defaultdict(set)
by_region = collections.defaultdict(list)
for camera in cameras:
    names_at[camera["lat"], camera["lng"]].add(camera["name"])
    by_region[camera["region"]].append(camera)
centers = {region: (statistics.median(c["lat"] for c in items), statistics.median(c["lng"] for c in items)) for region, items in by_region.items()}


def km(camera):
    lat, lng = centers[camera["region"]]
    return math.hypot((camera["lat"] - lat) * 111, (camera["lng"] - lng) * 111 * math.cos(math.radians(lat)))


cells, seen, kept = collections.defaultdict(lambda: {"a": [], "c": []}), set(), collections.Counter()
for camera in cameras:
    key = (camera["name"], camera["lat"], camera["lng"])
    if key in seen:
        dropped["중복"] += 1
        continue
    seen.add(key)
    if len(names_at[camera["lat"], camera["lng"]]) >= MAX_NAMES_AT_POINT:
        dropped["한 좌표에 몰림"] += 1
        continue
    if km(camera) > MAX_KM_FROM_REGION:
        dropped["관할 지역과 먼 좌표"] += 1
        continue
    cell = cells[f"{math.floor(camera['lat'] * CELLS_PER_DEGREE)}_{math.floor(camera['lng'] * CELLS_PER_DEGREE)}"]
    agency = list(camera["agency"])
    if agency not in cell["a"]:
        cell["a"].append(agency)
    identity = hashlib.sha1("|".join(map(str, key)).encode()).hexdigest()[:10]
    cell["c"].append([identity, camera["name"], camera["address"], camera["lat"], camera["lng"], int(camera["zone"]), camera["year"], cell["a"].index(agency)])
    kept[camera["region"]] += 1

if sum(kept.values()) < 10000:
    raise SystemExit(f"카메라가 {sum(kept.values())}대뿐이라 자료 이상으로 보고 중단")
TARGET.mkdir(parents=True, exist_ok=True)
for old in TARGET.glob("*.json"):
    old.unlink()
for key, cell in cells.items():
    (TARGET / f"{key}.json").write_text(json.dumps(cell, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
INDEX.parent.mkdir(parents=True, exist_ok=True)
INDEX.write_text(json.dumps({"total": sum(kept.values()), "regions": len(kept), "seoulUpdatedOn": meta.get("seoulUpdatedOn"), "cells": sorted(cells)}, separators=(",", ":")) + "\n", encoding="utf-8")
print("카메라", sum(kept.values()), "지역", len(kept), "파일", len(cells), "제외", dict(dropped))
