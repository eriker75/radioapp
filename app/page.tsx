"use client"
import { useState, useEffect } from "react"
import { Search, Play, Pause, Volume2, LogOut, TestTube } from "lucide-react"
import StationList from "../src/components/StationList"
import RadioPlayer from "../src/components/RadioPlayer"

interface Station {
  uuid: string
  name: string
  favicon: string
  url_resolved: string
  country: string
  tags: string[]
}

interface Ad {
  id: string
  title: string
  description: string
  fileUrl: string
  scheduledTime: string
  createdAt: string
  playedAt?: string
}

const ADS_KEY = "radioapp_ads_v1"

const TEST_ADS = [
  {
    id: "test-1",
    title: "Anuncio de Prueba 1",
    description: "Primer anuncio de prueba",
    fileUrl: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/anuncio-HD6BOZwkS4vsdijVXxzvCqxFh6j51e.mp3",
    scheduledTime: "",
    createdAt: new Date().toISOString(),
  },
  {
    id: "test-2",
    title: "Anuncio de Prueba 2",
    description: "Segundo anuncio de prueba",
    fileUrl: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/anuncio%202-Bd9CSLpYCF5N1WSYg5fR6aDkLzITee.mp3",
    scheduledTime: "",
    createdAt: new Date().toISOString(),
  },
]

export default function Home() {
  const [selectedStation, setSelectedStation] = useState<Station | null>(null)
  const [ads, setAds] = useState<Ad[]>([])
  const [adPlaying, setAdPlaying] = useState(false)
  const [currentAd, setCurrentAd] = useState<Ad | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [currentTime, setCurrentTime] = useState(new Date())
  const [volume, setVolume] = useState(50)
  const [testAd, setTestAd] = useState<Ad | null>(null)
  const [testAdPlaying, setTestAdPlaying] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Load ads from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(ADS_KEY)
      setAds(stored ? JSON.parse(stored) : [])
    } catch {
      setAds([])
    }
  }, [])

  // Timer for scheduled ads
  useEffect(() => {
    if (adPlaying || testAdPlaying || !ads.length) return
    const timer = setInterval(() => {
      const now = new Date()
      const dueAd = ads.find((ad) => !ad.playedAt && ad.scheduledTime && new Date(ad.scheduledTime) <= now)
      if (dueAd) {
        setCurrentAd(dueAd)
        setAdPlaying(true)
        setIsPlaying(false) // Pause radio when ad starts
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [ads, adPlaying, testAdPlaying])

  function handleAdEnd() {
    if (!currentAd) return
    const updatedAds = ads.map((ad) => (ad.id === currentAd.id ? { ...ad, playedAt: new Date().toISOString() } : ad))
    localStorage.setItem(ADS_KEY, JSON.stringify(updatedAds))
    setAds(updatedAds)
    setAdPlaying(false)
    setCurrentAd(null)
    setIsPlaying(true) // Resume radio after ad
  }

  function playTestAd() {
    if (testAdPlaying || adPlaying) return
    const randomTestAd = TEST_ADS[Math.floor(Math.random() * TEST_ADS.length)]
    setTestAd(randomTestAd)
    setTestAdPlaying(true)
    setIsPlaying(false) // Pause radio when test ad starts
  }

  function handleTestAdEnd() {
    console.log("[v0] handleTestAdEnd called")
    console.log("[v0] Test ad ended, current selectedStation:", selectedStation)
    console.log("[v0] Test ad ended, current isPlaying:", isPlaying)
    console.log("[v0] Before cleanup - testAdPlaying:", testAdPlaying, "testAd:", testAd)

    setTestAdPlaying(false)
    setTestAd(null)

    console.log("[v0] Test ad state cleared")

    if (selectedStation) {
      setIsPlaying(true)
      console.log("[v0] Set isPlaying to true for station:", selectedStation.name)
    } else {
      console.log("[v0] No selected station to resume")
    }
  }

  return (
    <div className="min-h-screen bg-zinc-900 text-white flex flex-col h-screen">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="p-4 md:p-6 bg-zinc-800/50 border-b border-zinc-700">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center justify-between w-full md:w-auto">
              <h1 className="text-2xl md:text-3xl font-bold text-green-500">RadioStream</h1>
              <button className="md:hidden bg-zinc-700 hover:bg-zinc-600 text-white px-3 py-1 rounded-lg text-sm transition-colors flex items-center gap-1">
                <LogOut size={14} />
                Salir
              </button>
            </div>
            <div className="flex items-center gap-4 w-full md:w-auto">
              {selectedStation && (
                <div className="hidden md:flex items-center gap-2 bg-zinc-800 px-3 py-2 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-zinc-300">Reproduciendo: {selectedStation.name}</span>
                </div>
              )}
              <div className="relative flex-1 md:flex-none">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400" size={16} />
                <input
                  type="text"
                  placeholder="Buscar emisoras..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-zinc-700 text-white pl-10 pr-4 py-2 rounded-lg w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <button
                onClick={playTestAd}
                disabled={testAdPlaying || adPlaying}
                className="bg-orange-600 hover:bg-orange-700 disabled:bg-zinc-600 disabled:cursor-not-allowed text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
              >
                <TestTube size={16} />
                <span className="hidden md:inline">Probar Anuncio</span>
              </button>
              <button className="hidden md:flex bg-zinc-700 hover:bg-zinc-600 text-white px-4 py-2 rounded-lg transition-colors items-center gap-2">
                <LogOut size={16} />
                Salir
              </button>
            </div>
          </div>
        </header>

        {selectedStation && (
          <div className="md:hidden bg-zinc-800 px-4 py-2 border-b border-zinc-700">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 md:w-12 md:h-12 bg-zinc-700 rounded overflow-hidden flex-shrink-0">
                {selectedStation.favicon && (
                  <img
                    src={selectedStation.favicon || "/placeholder.svg"}
                    alt={selectedStation.name}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-xs md:text-sm truncate">{selectedStation.name}</p>
                <p className="text-zinc-400 text-xs truncate">{selectedStation.country}</p>
              </div>
            </div>
          </div>
        )}

        {/* Station Grid */}
        <div className="flex-1 p-4 md:p-6 overflow-y-auto">
          <StationList
            onSelect={(station) => {
              console.log("[v0] Station selected:", station.name)
              console.log("[v0] Current adPlaying:", adPlaying, "testAdPlaying:", testAdPlaying)
              if (!adPlaying && !testAdPlaying) {
                setSelectedStation(station)
                setIsPlaying(true)
                console.log("[v0] Station set and playing started")
              } else {
                console.log("[v0] Station selection blocked due to ad playing")
              }
            }}
            selectedStation={selectedStation}
            searchQuery={searchQuery}
          />
        </div>
      </div>

      <div className="h-16 md:h-20 bg-zinc-800 border-t border-zinc-700 px-4 md:px-6 flex items-center justify-between">
        {/* Left - Current Station Info */}
        <div className="flex items-center space-x-2 md:space-x-4 flex-1 min-w-0">
          {selectedStation && !testAdPlaying && !adPlaying && (
            <>
              <div className="w-8 h-8 md:w-12 md:h-12 bg-zinc-700 rounded overflow-hidden flex-shrink-0">
                {selectedStation.favicon && (
                  <img
                    src={selectedStation.favicon || "/placeholder.svg"}
                    alt={selectedStation.name}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-xs md:text-sm truncate">{selectedStation.name}</p>
                <p className="text-zinc-400 text-xs truncate">{selectedStation.country}</p>
              </div>
            </>
          )}
          {testAdPlaying && testAd && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 md:w-12 md:h-12 bg-orange-600 rounded flex items-center justify-center flex-shrink-0">
                <TestTube size={16} />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-xs md:text-sm text-orange-400 truncate">{testAd.title}</p>
                <p className="text-zinc-400 text-xs truncate">Anuncio de prueba</p>
              </div>
            </div>
          )}
          {adPlaying && currentAd && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 md:w-12 md:h-12 bg-red-600 rounded flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold">AD</span>
              </div>
              <div className="min-w-0">
                <p className="font-medium text-xs md:text-sm text-red-400 truncate">{currentAd.title}</p>
                <p className="text-zinc-400 text-xs truncate">Anuncio en reproducción</p>
              </div>
            </div>
          )}
        </div>

        {/* Center - Player Controls */}
        <div className="flex items-center justify-center px-4">
          <button
            onClick={() => {
              if (!adPlaying && !testAdPlaying) {
                setIsPlaying(!isPlaying)
              }
            }}
            disabled={adPlaying || testAdPlaying}
            className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-colors ${
              adPlaying || testAdPlaying
                ? "bg-red-500 text-white cursor-not-allowed"
                : "bg-green-500 hover:bg-green-600 text-black"
            }`}
          >
            {isPlaying && !adPlaying && !testAdPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
        </div>

        {/* Right - Volume and Clock */}
        <div className="flex items-center space-x-2 md:space-x-4 flex-1 justify-end">
          <div className="hidden md:flex items-center space-x-2">
            <Volume2 size={16} className="text-zinc-400" />
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-16 md:w-20 accent-green-500"
            />
          </div>
          <div className="text-xs md:text-sm font-mono text-zinc-400">
            {currentTime.toLocaleTimeString("es-ES", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        </div>
      </div>

      {/* Hidden Radio Player Component */}
      <div className="hidden">
        <RadioPlayer
          station={selectedStation}
          ad={adPlaying ? currentAd : null}
          onAdEnd={handleAdEnd}
          isPlaying={isPlaying}
          volume={volume}
          testAd={testAdPlaying ? testAd : null}
          onTestAdEnd={handleTestAdEnd}
        />
      </div>
    </div>
  )
}
