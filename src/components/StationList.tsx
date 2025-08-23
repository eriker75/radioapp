"use client"
import { useState, useEffect } from "react"
import Image from "next/image"
import { useQuery } from "@tanstack/react-query"
import { Play, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "../../components/ui/button"
import radioApi from "../config/axios"

import type { Station } from "../types/Station";

interface StationListProps {
  onSelect: (station: Station) => void
  selectedStation: Station | null
  searchQuery?: string
  isPlaying?: boolean
}

export default function StationList({ onSelect, selectedStation, searchQuery = "", isPlaying }: StationListProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 4

  // React Query for fetching station data
  const {
    data: stations,
    isLoading: loading,
    isError,
  } = useQuery({
    queryKey: ["stations", "topvote", 20],
    queryFn: async () => {
      const res = await radioApi.get<Omit<Station, 'uuid'>[]>("/stations/topvote/20")
      // Map into Station, injecting 'uuid' from 'stationuuid'
      return res.data.map(station => ({
        ...station,
        uuid: station.stationuuid,
      }))
    },
  })

  const filteredStations =
    stations?.filter(
      (station) =>
        station.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        station.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (station.tags &&
          station.tags
            .split(",")
            .map(t => t.trim().toLowerCase())
            .some((tag: string) => tag.includes(searchQuery.toLowerCase()))
        ),
    ) || []

  const totalPages = Math.ceil(filteredStations.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentStations = filteredStations.slice(startIndex, endIndex)

  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery])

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
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
            {currentStations.map((station, idx) => {
              const isCurrent = selectedStation?.stationuuid === station.stationuuid;
              const isCardPlaying = isPlaying && isCurrent;
              return (
                <div
                  key={station.stationuuid && station.stationuuid !== "-" ? station.stationuuid : `${station.name}-${idx}`}
                  onClick={() => onSelect(station)}
                  className={`group relative bg-zinc-800 hover:bg-zinc-700 rounded-lg p-4 cursor-pointer transition-all duration-200 hover:shadow-lg
                    ${isCurrent ? "bg-zinc-700 ring-2 ring-green-500" : ""}
                    ${isCardPlaying ? "bg-green-400/20 ring-2 ring-green-400" : ""}
                  `}
                >
                  {/* Playback badge if this is the playing card */}
                  {isCardPlaying && (
                    <span className="absolute top-2 right-2 px-3 py-1 rounded-full bg-green-500/80 text-white font-bold text-xs uppercase shadow ring-2 ring-green-500 select-none transition z-20">
                      REPRODUCIENDO
                    </span>
                  )}
                {/* Station Image */}
                <div className="relative mb-4">
                  <div className="aspect-square rounded-lg overflow-hidden bg-zinc-700 z-0">
                    <StationFavicon
                      src={station.favicon}
                      alt={station.name ? `${station.name} favicon` : "Station favicon"}
                    />
                  </div>

                  {/* Play Button Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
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
                    {station.tags && station.tags.split(",").filter(Boolean).length > 0 && (
                      <span className="ml-1">
                        • {station.tags.split(",")[0].trim()}
                      </span>
                    )}
                  </p>
                </div>
              </div>)
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700"
              >
                <ChevronLeft size={16} />
                Anterior
              </Button>

              <span className="text-zinc-400 text-sm px-4">
                Página {currentPage} de {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700"
              >
                Siguiente
                <ChevronRight size={16} />
              </Button>
            </div>
          )}
        </>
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
