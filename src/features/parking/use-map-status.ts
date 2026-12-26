"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TileLayer } from "leaflet";

export type MapStatus = "ok" | "offline" | "error" | "retrying";

/** 지도 타일의 성공·실패와 네트워크 연결을 살펴 안내할 상태를 정한다. */
export function useMapStatus() {
  const layer = useRef<TileLayer | null>(null);
  const counts = useRef({ loaded: 0, failed: 0 });
  const [online, setOnline] = useState(true);
  const [tiles, setTiles] = useState<"ok" | "error" | "retrying">("ok");

  const retry = useCallback(() => { setTiles("retrying"); layer.current?.redraw(); }, []);
  useEffect(() => {
    const update = () => { setOnline(navigator.onLine); if (navigator.onLine) layer.current?.redraw(); };
    setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  const eventHandlers = useMemo(() => ({
    loading: () => { counts.current = { loaded: 0, failed: 0 }; },
    tileload: () => { counts.current.loaded += 1; },
    tileerror: () => { counts.current.failed += 1; },
    // 타일 요청이 모두 끝난 시점. 절반 이상 실패했을 때만 오류로 본다.
    load: () => { const { loaded, failed } = counts.current; setTiles(failed > 0 && failed >= loaded ? "error" : "ok"); },
  }), []);

  const status: MapStatus = online ? tiles : "offline";
  return { layer, eventHandlers, status, retry };
}
