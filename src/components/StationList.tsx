import React, { useEffect, useState } from "react";
import Image from "next/image";

interface Station {
  uuid: string;
  name: string;
  favicon: string;
  url_resolved: string;
  country: string;
  tags: string[];
}

interface StationListProps {
  onSelect: (station: Station) => void;
  selectedStation: Station | null;
}

export default function StationList({
  onSelect,
  selectedStation
}: StationListProps) {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStations() {
      setLoading(true);
      try {
        const res = await fetch(
          "https://de1.api.radio-browser.info/json/stations/topvote/20"
        );
        const data = await res.json();
        setStations(data);
      } catch {
        setStations([]);
      }
      setLoading(false);
    }
    fetchStations();
  }, []);

  return (
    <section className="w-full sm:w-1/3 p-4 bg-white rounded shadow min-h-[200px] max-h-[75vh] overflow-auto">
      <h2 className="text-lg font-semibold mb-2">Stations Populares</h2>
      {loading ? (
        <div className="text-center text-gray-400 py-8">Cargando...</div>
      ) : stations.length === 0 ? (
        <div className="text-center text-gray-400 py-8">Sin resultados</div>
      ) : (
        <ul className="space-y-3">
          {stations.map((station, idx) => (
            <li
              key={
                station.uuid && station.uuid !== "-"
                  ? station.uuid
                  : `${station.name}-${idx}`
              }
              onClick={() => onSelect(station)}
              className={`flex items-center gap-3 cursor-pointer rounded p-2 transition min-h-[56px] ${
                selectedStation?.uuid === station.uuid
                  ? "bg-blue-200"
                  : "hover:bg-blue-100"
              }`}
            >
              <StationFavicon
                src={station.favicon}
                alt={
                  station.name ? `${station.name} favicon` : "Station favicon"
                }
              />
              <div>
                <span className="font-semibold text-sm">{station.name}</span>
                <div className="text-xs text-gray-500">{station.country}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Remove the following duplicate declarations from inside the render body
// (these are ONLY valid at module scope):
// import Image from "next/image";
// function StationFavicon({ src, alt }: { src: string | undefined; alt: string }) { ... }

// Move StationFavicon to module-scope:

/**
 * StationFavicon component handles different favicon formats (SVG, PNG, etc)
 * - SVGs: uses SVG placeholder and safe rendering
 * - PNG/JPG: uses PNG placeholder if load fails
 */
function StationFavicon({
  src,
  alt
}: {
  src: string | undefined;
  alt: string;
}) {
  const [imgError, setImgError] = useState(false);

  // Determine if src is SVG by extension (case-insensitive)
  const isSvg = typeof src === 'string' && src.trim().toLowerCase().endsWith('.svg');

  // Pick proper placeholder based on image type
  const placeholder = isSvg ? "/placeholder-logo.svg" : "/placeholder-logo.png";

  // Use original src if available and not errored, otherwise fallback placeholder
  const imgSrc = !imgError && src ? src : placeholder;

  // To minimize SVG rendering issues with object-cover, let style pass through normally
  // If you want to fix specific issues, conditionally choose styles below. For now, unify.
  return (
    <Image
      src={imgSrc}
      alt={alt}
      width={32}
      height={32}
      className="rounded bg-gray-200 object-cover"
      onError={() => setImgError(true)}
      unoptimized
    />
  );
}
