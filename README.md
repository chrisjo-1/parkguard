# PARKGUARD · 파크가드 프론트엔드

주차 예정 지점 주변의 주정차 단속 CCTV를 시각화하는 모바일 우선 웹앱의 프론트엔드 UI·UX입니다. 현재 데이터는 모두 가상의 카메라·시간·방향·범위 샘플이며 실제 주차단속 현황은 아닙니다.

## 파일 구조

```text
src/
  app/
    layout.tsx                 # 한국어 메타데이터·SEO·글꼴
    page.tsx                   # 홈 화면
    globals.css                # 데스크톱 정보 레일·모바일 하단 시트
  components/ui/
    button.tsx                 # shadcn/ui 방식의 Radix Slot 버튼
    dialog.tsx                 # shadcn/ui 방식의 Radix 접근성 Dialog
  features/parking/
    parking-app.tsx            # 전체 화면 연결
    app-header.tsx             # 브랜드·내 위치·메뉴
    parking-sidebar.tsx        # 지역 검색·반경·목록
    parking-map.tsx            # Leaflet 지도·부채꼴·방향선·마커
    camera-card.tsx            # 카메라 목록 카드
    camera-detail.tsx          # 카메라 상세
    info-dialog.tsx            # 이용 가이드·데이터 안내
    use-parking.ts             # 위치·필터·선택·로컬 북마크 상태
    types.ts                   # 타입 정의
    data/cameras.ts            # 가상 UI 데이터, 교체 지점
  lib/
    geo.ts                     # 실제 지리 좌표 기반 거리·방위각 계산
    utils.ts                   # 클래스 조합
public/
  icon.svg
  robots.txt
next.config.ts                 # Next.js 정적 export 설정
.env.example
```

## 로컬 실행

Node.js 22와 pnpm 11.25.0을 권장합니다. 프로젝트 폴더에서 아래 명령을 실행합니다.

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm install --frozen-lockfile
pnpm dev
```

브라우저에서 `http://localhost:3000`을 엽니다. 모바일 실제 기기의 GPS는 HTTPS 또는 localhost 보안 컨텍스트가 필요하며 사용자가 브라우저 위치 권한을 허용해야 합니다. 임베디드 미리보기의 브라우저 정책 때문에 권한 요청이 차단될 수도 있습니다. 이 경우 지도를 클릭해서 지점을 선택하면 됩니다.

```bash
pnpm typecheck
pnpm build
```

정적 결과물은 `out/`에 생성됩니다. Next.js 15, React 19, Tailwind CSS 4, Radix UI 기반 shadcn/ui 패턴, Leaflet을 사용합니다.

## 데이터

이 절이 다른 설명과 다르면 이 절이 맞습니다.

| 정보 | 출처 | 방식 |
|---|---|---|
| 단속 CCTV (서울) | 서울 열린데이터광장 OA-20471 | 매달 자동 수집 |
| 단속 CCTV (서울 외) | 공공데이터포털 전국무인교통단속카메라표준데이터, 단속구분 4 | 매달 자동 수집 |
| 주차장 | OpenStreetMap (Overpass, private.coffee) | 브라우저에서 직접 조회 |
| 장소 검색 | Nominatim | 검색을 눌렀을 때만 조회 |

`.github/workflows/cctv-data.yml`이 매달 5일 `scripts/fetch_cctv.py`(원본 저장: `data/cctv/`)와 `scripts/build_cctv.py`(지역별 파일: `public/cctv/`)를 실행하고, 바뀐 자료가 있으면 `main`에 저장합니다. 앱은 선택 지점 주변 3km의 지역 파일만 내려받습니다.

단속 시간과 촬영 방향은 원본에 없어 ‘미확인’으로 둡니다. 서로 다른 5곳 이상이 한 좌표에 몰린 행과 관할 지역에서 40km 넘게 떨어진 행은 좌표 오류로 보고 제외합니다. 주차장·장소 검색 서버는 공개 서버라 소규모 체험용입니다.

## Android 앱

Capacitor 8 프로젝트가 `android/`에 있습니다. `pnpm android:sync`로 웹 빌드를 앱에 복사합니다. APK 빌드·서명·확인 항목은 [ANDROID_BUILD.md](ANDROID_BUILD.md)를 참고하세요.

앱 전용 코드는 `src/lib/location/`(웹·네이티브 위치 분리)과 `src/lib/native/`(플랫폼 판별, 뒤로가기)에 있습니다. 본문 글꼴은 Google Fonts 대신 앱에 포함한 Noto Sans KR을 사용합니다.

## 환경 변수

프론트엔드 예시에 필요한 API 키·환경 변수는 없습니다. OpenStreetMap 공개 타일은 네트워크 연결이 필요합니다. `.env.example`은 선택적 공개 도메인 변수만 설명합니다. 실제 도메인이 정해지기 전에는 canonical 및 sitemap의 절대 주소를 추측하지 않습니다. 추후 `NEXT_PUBLIC_SITE_URL`을 실제 HTTPS 도메인으로 설정하고 해당 도메인으로 sitemap과 OG 이미지를 구성해야 합니다.

## 구현된 동작

지도 클릭으로 주차 예정 지점을 바꿀 수 있고, 내 위치 버튼은 브라우저 GPS 권한을 요청합니다. 반경 100·300·500m에 따라 실제 거리로 샘플을 필터링합니다. 지역 검색은 역삼역·테헤란로·논현로 예시만 제공합니다. 목록과 지도 카메라 선택은 연동되며 노란 부채꼴, 방향선, 마커는 예시 geometry를 표시합니다. 레이어 설정에서 시야 범위와 탐색 반경을 켜거나 끌 수 있습니다. 북마크는 이 기기의 localStorage에만 저장됩니다.

실제 현재 위치로 이동하더라도 샘플 카메라를 사용자 주변으로 임의 재배치하지 않습니다. 샘플 지역 밖에서는 실데이터 미연동 안내를 표시합니다. CCTV 없음, 영역 밖, 예정된 운영시간 밖 등의 상태가 주차 가능 또는 단속 면제를 뜻하지 않습니다.

## 후속 연동과 섹션 구조

현재는 백엔드, 인증, 실데이터, 관리자 저장 기능을 구현하지 않았습니다. CCTV 데이터를 `data/cameras.ts`의 하드코딩 대신 검증된 데이터 공급 모듈로 대체하고, 공개되지 않은 방향·범위·실시간 상태는 null로 유지하는 방식으로 확장합니다. 위치와 기본 제원, geometry의 근거와 신뢰도, 예정 운영시간, 실제 가동 상태는 별도 필드로 설계해야 합니다.

주요 UI에 `section-header`, `section-search`, `section-camera-list`, `section-map`, `section-camera-detail`, `section-disclaimer`를 부여했습니다. `data-section-locked`는 향후 관리자 편집을 위한 UI 메타데이터이며 현재 보안 잠금이나 관리자 권한 기능은 아닙니다.

위치는 서버로 저장하지 않습니다. 지도 타일 제공자에는 IP·표시 지역이 전달될 수 있으며 브라우저 저장소에는 CCTV 샘플 ID만 저장합니다.

## 참고

[서울 중구 공공 CCTV 위치정보](https://data.seoul.go.kr/dataList/OA-20473/S/1/datasetView.do)는 공개되는 항목의 참고 출처일 뿐 이 앱의 샘플 CCTV 출처가 아닙니다. [OpenStreetMap](https://www.openstreetmap.org/copyright) 지도를 사용하고 출처를 화면에 표시합니다. 실제 서비스 출시 시 지도 제공자의 타일 사용 정책과 한국 내 지도 제공 서비스의 이용약관을 별도로 검토해야 합니다.
