"use client";
import { useState } from "react";
import { ArrowUpRight, LoaderCircle, MapPin, Search, X } from "lucide-react";
import { useBackHandler } from "@/lib/native/back-navigation";
import { searchPlaces, type Place } from "@/lib/places/search";
import { SAMPLE_SEARCHES } from "./data/cameras";
import type { ParkingState } from "./use-parking";

const SHORTCUTS: Place[] = SAMPLE_SEARCHES.map(item => ({ id: item.label, ...item }));

export function PlaceSearch({ state }: { state: ParkingState }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [places, setPlaces] = useState<Place[]>([]);
  useBackHandler(open, () => setOpen(false));
  const choose = (place: Place) => { state.chooseTarget(place.position, place.label); setQuery(place.label); setOpen(false); };
  const submit = async () => {
    if (!query.trim() || status === "loading") return;
    setOpen(true); setStatus("loading");
    try { setPlaces(await searchPlaces(query)); setStatus("done"); } catch { setStatus("error"); }
  };
  const shown = status === "done" ? places : status === "idle" ? SHORTCUTS : [];
  const caption = status === "done" ? `검색 결과 ${places.length}곳` : status === "idle" ? "바로 가보기" : "전국 장소 검색";

  return <>
    <form className={`location-search ${open ? "focused" : ""}`} role="search" onSubmit={event => { event.preventDefault(); void submit(); }}>
      <input type="search" enterKeyHint="search" aria-label="목적지 검색" placeholder="목적지나 주소 검색" value={query} maxLength={80} onChange={event => { setQuery(event.target.value); setStatus("idle"); setOpen(true); }} onFocus={() => setOpen(true)} />
      {query && <button type="button" aria-label="검색어 지우기" onClick={() => { setQuery(""); setStatus("idle"); setOpen(false); }}><X size={15} /></button>}
      <button type="submit" className="search-submit" aria-label="검색">{status === "loading" ? <LoaderCircle size={18} className="animate-spin" /> : <Search size={18} />}</button>
    </form>
    {open && <div className="search-results"><div className="search-caption"><span>{caption}</span><button onClick={() => setOpen(false)} aria-label="검색 닫기"><X size={14} /></button></div>
      {shown.map(place => <button key={place.id} className="search-result" onClick={() => choose(place)}><MapPin size={16} /><span><strong>{place.label}</strong><small>{place.description}</small></span><ArrowUpRight size={15} /></button>)}
      {status === "loading" && <p className="no-results">찾고 있어요.</p>}
      {status === "done" && !places.length && <p className="no-results">찾은 곳이 없어요. 역 이름이나 도로명 주소로 다시 검색하거나 지도를 눌러 선택하세요.</p>}
      {status === "error" && <p className="no-results">검색 서버에 연결하지 못했어요. 잠시 뒤 다시 검색하거나 지도를 눌러 선택하세요.</p>}
    </div>}
  </>;
}
