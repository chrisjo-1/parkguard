import type { EnforcementCamera } from "./types";

/** 여러 지자체가 고정형 단속 CCTV의 촬영 범위로 안내하는 값. 안내가 없는 곳은 추정으로 표시한다. */
export const ENFORCEMENT_RANGE = 100;

type Source = { label: string; url: string };
type AgencyRule = {
  /** 관리기관 이름이 이 값으로 시작하면 적용한다. */
  agency: string;
  hours?: string[];
  grace?: string;
  source?: Source;
  /** 지자체가 촬영 범위를 100m로 직접 안내한 경우의 출처 */
  rangeSource?: Source;
};

export const RULES_CHECKED_ON = "2026-12-27";
const GANGNAM = { label: "강남구청 안내", url: "https://www.gangnam.go.kr/board/parking/list.do?mid=ID02_010901" };
const PAJU = { label: "파주시 안내", url: "https://www.paju.go.kr/www/www_02/environment/traffic_safe_traffic/traffic_safe_traffic_08/traffic_safe_traffic_08_04.jsp" };

// 지자체 누리집이나 구청 발표를 다룬 보도에서 확인한 내용만 적는다. 확인하지 못한 지역은 넣지 않는다.
const RULES: AgencyRule[] = [
  { agency: "서울특별시 강남구", hours: ["큰길 07:00~22:00", "이면도로 08:00~22:00", "일부 심야·24시간"], source: GANGNAM, rangeSource: GANGNAM },
  { agency: "서울특별시 종로구", hours: ["09:00~21:00"], grace: "매일 11:00~15:00", source: { label: "종로구 발표 보도(2026.7.)", url: "https://m.news.nate.com/view/20260708n31233" } },
  { agency: "서울특별시 금천구", hours: ["평일 07:00~22:00", "주말·공휴일 09:00~19:00(계도 위주)"], grace: "평일 11:00~14:30", source: { label: "금천구청 안내", url: "https://www.geumcheon.go.kr/portal/contents.do?key=238" } },
  { agency: "서울특별시 동대문구", hours: ["09:00~21:00"], grace: "11:00~15:00", source: { label: "동대문구 발표 보도(2026.8.)", url: "https://www.sidaeilbo.co.kr/1250922" } },
  { agency: "서울특별시 강동구", rangeSource: { label: "강동구청 안내", url: "https://gangdong.go.kr/web/newportal/contents/gdp_003_002_011_001" } },
  { agency: "서울특별시 노원구", hours: ["평일 08:00~20:00"], source: { label: "노원구청 안내", url: "https://www.nowon.kr/www/info/info5/info5_01.jsp" } },
  { agency: "서울특별시 영등포구", grace: "11:00~14:30, 17:30~21:00", source: { label: "영등포구 발표 보도(2026.10.)", url: "https://www.shinailbo.co.kr/news/articleView.html?idxno=5074627" } },
  { agency: "경기도 평택시", hours: ["평일 08:00~20:00 기준", "카메라마다 다를 수 있음"], grace: "11:30~14:00(어린이보호구역 제외)", source: { label: "평택시 안내", url: "https://www.pyeongtaek.go.kr/car/contents.do?mid=0205000000" } },
  { agency: "경기도 고양시", hours: ["평일 08:00~21:00", "주말·공휴일 11:00~18:00"], source: { label: "고양시 안내", url: "https://www.goyang.go.kr/www/www03/www03_5/www03_5_7.jsp" } },
  { agency: "경기도 파주시", hours: ["평일 09:00~21:00", "주말·공휴일 09:00~18:00"], source: PAJU, rangeSource: PAJU },
  { agency: "경기도 화성시", hours: ["평일 07:00~22:00", "주말 09:00~18:00"], source: { label: "화성시 안내", url: "https://parking.hscity.go.kr/vinf/vinf_cctv.jsp" } },
  { agency: "대구광역시 남구", hours: ["07:00~22:00"], source: { label: "대구 남구청 안내", url: "https://nam.daegu.kr/index.do?menu_id=00203053" } },
  { agency: "부산광역시 연제구", hours: ["매일 07:00~23:00", "일부 24시간"], grace: "11:30~14:30", source: { label: "부산 연제구청 안내", url: "https://www.yeonje.go.kr/portal/contents.do?mId=0601060400" } },
  { agency: "부산광역시 강서구", hours: ["07:00~23:00"], grace: "11:00~14:00", source: { label: "부산 강서구청 안내", url: "https://www.bsgangseo.go.kr/bsgangseo/contents.do?mId=0301110000/1000" } },
];
const SUJEONG = { label: "성남시 수정구청 안내", url: "https://www.sujeong-gu.go.kr/sub/content.asp?cIdx=113" };

export function rulesFor(camera: Pick<EnforcementCamera, "agency" | "address">): Omit<AgencyRule, "agency"> {
  if (camera.agency.startsWith("경기도 성남시") && camera.address.includes("수정구")) return { rangeSource: SUJEONG };
  return RULES.find(rule => camera.agency.startsWith(rule.agency)) ?? {};
}
