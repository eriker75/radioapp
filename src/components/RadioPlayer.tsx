import Image from "next/image";
import React, { useEffect, useRef } from "react";

interface Station {
  uuid: string;
  name: string;
  favicon: string;
  url_resolved: string;
  country: string;
  tags: string[] | string;
}

interface Ad {
  id: string;
  title: string;
  description: string;
  fileUrl: string;
  scheduledTime: string;
  createdAt: string;
  playedAt?: string;
}

interface RadioPlayerProps {
  station: Station | null;
  ad: Ad | null;
  onAdEnd: () => void;
}

export default function RadioPlayer({ station, ad, onAdEnd }: RadioPlayerProps) {
  const radioRef = useRef<HTMLAudioElement | null>(null);
  const adRef = useRef<HTMLAudioElement | null>(null);

  // On ad start: pause radio audio
  useEffect(() => {
    if (ad && radioRef.current) {
      radioRef.current.pause();
    }
  }, [ad]);

  // On ad change (if any): play ad audio, notify parent on ended
  useEffect(() => {
    if (ad && adRef.current) {
      adRef.current.load();
      adRef.current.play();
      // when ad ends, resume radio
      const handler = () => onAdEnd();
      adRef.current.addEventListener("ended", handler);
      // Fix: capture the ref's value so cleanup uses the correct node
      const currentAdAudio = adRef.current;
      return () => currentAdAudio?.removeEventListener("ended", handler);
    }
  }, [ad, onAdEnd]);

  // On ad disappearance: resume radio audio
  useEffect(() => {
    if (!ad && radioRef.current) {
      radioRef.current.play().catch(() => {});
    }
  }, [ad]);

  // Parse tags for robust handling (API may return string or array)
  function getTagArray(station: Station | null): string[] {
    if (!station?.tags) return [];
    if (Array.isArray(station.tags)) return station.tags;
    if (typeof station.tags === "string")
      return station.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    return [];
  }

  return (
    <section className="w-full sm:w-2/3 p-4 bg-white rounded shadow min-h-[200px]">
      {ad ? (
        <div>
          <div className="mb-4 flex items-center gap-3">
            <div className="bg-blue-200 rounded px-2 py-1 font-semibold text-blue-800 text-sm">
              Reproduciendo anuncio
            </div>
            <div className="text-sm font-bold">{ad.title}</div>
          </div>
          <div className="font-sm text-gray-700 mb-2">{ad.description}</div>
          <audio ref={adRef} src={ad.fileUrl} controls autoPlay className="w-full" />
        </div>
      ) : !station ? (
        <div className="flex flex-col items-center justfy-center text-gray-400 h-full py-12">
          <span className="mb-2 text-lg font-semibold">Selecciona una emisora</span>
          <span>El reproductor aparecerá aquí.</span>
        </div>
      ) : (
        <div>
          <div className="flex gap-4 items-center mb-4">
            <Image
              src={station.favicon || "/file.svg"}
              alt={station.name}
              width={56}
              height={56}
              className="rounded bg-gray-200 object-cover"
              onError={(e) =>
                ((e.target as HTMLImageElement).src = "/file.svg")
              }
            />
            <div>
              <div className="font-bold text-lg">{station.name}</div>
              <div className="text-xs text-gray-500">{station.country}</div>
              <div className="text-xs text-gray-500">
                {getTagArray(station)
                  .slice(0, 4)
                  .join(", ")}
              </div>
            </div>
          </div>
          <audio
            ref={radioRef}
            src={station.url_resolved}
            controls
            className="w-full"
            preload="none"
            autoPlay
          >
            Tu navegador no soporta el elemento de audio.
          </audio>
        </div>
      )}
    </section>
  );
}
