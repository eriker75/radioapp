"use client"
import { useState } from "react"
import Image from "next/image"
import { useQuery } from "@tanstack/react-query"
import { Play } from "lucide-react"
import radioApi from "../config/axios"

interface Station {
  uuid: string
  name: string
  favicon: string
  url_resolved: string
  country: string
  tags: string[]
}

interface StationListProps {
  onSelect: (station: Station) => void
  selectedStation: Station | null
  searchQuery?: string
}

export default function StationList({ onSelect, selectedStation, searchQuery = "" }: StationListProps) {
  // React Query for fetching station data
  const {
    data: stations,
    isLoading: loading,
    isError,
  } = useQuery({
    queryKey: ["stations", "topvote", 20],
    queryFn: async () => {
      const res = await radioApi.get<Station[]>("/stations/topvote/20")
      return res.data
    },
  })

  const filteredStations =
    stations?.filter(
      (station) =>
        station.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        station.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        station.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())),
    ) || []

  return (
    <div className="w-full">
      {loading ? (
        <div className="text-center text-zinc-400 py-8">Cargando...</div>
      ) : isError ? (
        <div className="text-center text-red-400 py-8">Error al cargar datos</div>
      ) : !filteredStations || filteredStations.length === 0 ? (
        <div className="text-center text-zinc-400 py-8">
          {searchQuery ? "No se encontraron emisoras" : "Sin resultados"}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredStations.map((station, idx) => (
            <div
              key={station.uuid && station.uuid !== "-" ? station.uuid : `${station.name}-${idx}`}
              onClick={() => onSelect(station)}
              className={`group relative bg-zinc-800 hover:bg-zinc-700 rounded-lg p-4 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                selectedStation?.uuid === station.uuid ? "bg-zinc-700 ring-2 ring-green-500" : ""
              }`}
            >
              {/* Station Image */}
              <div className="relative mb-4">
                <div className="aspect-square rounded-lg overflow-hidden bg-zinc-700">
                  <StationFavicon
                    src={station.favicon}
                    alt={station.name ? `${station.name} favicon` : "Station favicon"}
                  />
                </div>

                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <div className="w-12 h-12 bg-green-500 hover:bg-green-400 rounded-full flex items-center justify-center shadow-lg transform hover:scale-105 transition-all">
                    <Play size={20} className="text-black ml-1" />
                  </div>
                </div>
              </div>

              {/* Station Info */}
              <div className="space-y-1">
                <h3 className="font-semibold text-white text-sm line-clamp-2 leading-tight">{station.name}</h3>
                <p className="text-zinc-400 text-xs">
                  {station.country}
                  {station.tags.length > 0 && <span className="ml-1">• {station.tags[0]}</span>}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function StationFavicon({
  src,
  alt,
}: {
  src: string | undefined
  alt: string
}) {
  const [imgError, setImgError] = useState(false)

  // Determine if src is SVG by extension (case-insensitive)
  const isSvg = typeof src === "string" && src.trim().toLowerCase().endsWith(".svg")

  // Pick proper placeholder based on image type
  const placeholder = isSvg ? "/radio-station-logo.png" : "/radio-station-logo.png"

  // Use original src if available and not errored, otherwise fallback placeholder
  const imgSrc = !imgError && src ? src : placeholder

  return (
    <Image
      src={imgSrc || "/placeholder.svg"}
      alt={alt}
      fill
      className="object-cover"
      onError={() => setImgError(true)}
      unoptimized
    />
  )
}
