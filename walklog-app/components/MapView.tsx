"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { WalkRecord } from "@/lib/types";
import { MOOD_HEX_PIN, moodBg, moodText } from "@/lib/moodColors";

function pinIcon(record: WalkRecord) {
  const color = MOOD_HEX_PIN[record.mood];
  return L.divIcon({
    className: "walklog-pin",
    html: `<div style="width:22px;height:22px;border-radius:50%;background:${color};border:2.5px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.25);display:flex;align-items:center;justify-content:center;"><div style="width:6px;height:6px;border-radius:50%;background:white;"></div></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -14],
  });
}

export default function MapView({ records }: { records: WalkRecord[] }) {
  const center: [number, number] =
    records.length > 0 ? [records[0].lat, records[0].lng] : [37.5665, 126.978]; // 기본값: 서울

  return (
    <MapContainer center={center} zoom={14} style={{ position: "absolute", inset: 0 }}>
      {/*
        길·건물 윤곽만 옅게 남기고 도로명/상호 같은 라벨은 없는 미니멀 타일(CartoDB Positron,
        라벨 없는 버전)을 쓴다. 실제 위치·거리 감각은 유지하면서 내가 찍은 사진 위치(핀)가
        지도 위에서 가장 눈에 띄는 정보가 되도록 하기 위함.
      */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
        maxZoom={19}
      />
      {records.map((r) => (
        <Marker key={r.id} position={[r.lat, r.lng]} icon={pinIcon(r)}>
          <Popup closeButton={false} className="walklog-popup">
            <div style={{ width: 180, display: "flex", gap: 10 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={r.photo_url}
                alt={r.caption}
                style={{ width: 52, height: 52, borderRadius: 12, objectFit: "cover", flexShrink: 0 }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: 999,
                    width: "fit-content",
                    background: moodBg(r.mood),
                    color: moodText(r.mood),
                  }}
                >
                  {r.mood}
                </span>
                <div style={{ fontSize: 12, color: "var(--ink)", lineHeight: 1.35 }}>{r.caption}</div>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
