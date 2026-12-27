import type { Coordinate } from "@/features/parking/types";

/** 공공데이터에 등록된 고정식 불법주정차 단속 카메라. 운영시간·촬영 방향은 원본에 없어 다루지 않는다. */
export type EnforcementCamera = {
  id: string;
  name: string;
  address: string;
  position: Coordinate;
  schoolZone: boolean;
  installedYear: number | null;
  agency: string;
  phone: string;
  referenceDate: string;
  source: "seoul" | "national";
};
export type LocatedCamera = EnforcementCamera & { distance: number };

export const SOURCES = {
  seoul: { label: "서울 열린데이터광장", url: "https://data.seoul.go.kr/dataList/OA-20471/S/1/datasetView.do" },
  national: { label: "공공데이터포털 전국무인교통단속카메라표준데이터", url: "https://www.data.go.kr/data/15028200/standard.do" },
} as const;
