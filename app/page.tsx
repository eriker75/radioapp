"use client"
import { useState, useEffect } from "react"
import { Search, Play, Pause, SkipBack, SkipForward, Volume2, Plus, Trash2, X, Upload } from "lucide-react"
import StationList from "../src/components/StationList"
import RadioPlayer from "../src/components/RadioPlayer"

// Station type for prop sharing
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
  scheduledTime: string // ISO string
  createdAt: string
  playedAt?: string // ISO string (for history)
}

const ADS_KEY = "radioapp_ads_v1"

export default function Home() {
  const [selectedStation, setSelectedStation] = useState<Station | null>(null)
  const [ads, setAds] = useState<Ad[]>([])
  const [adPlaying, setAdPlaying] = useState(false)
  const [currentAd, setCurrentAd] = useState<Ad | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showAdModal, setShowAdModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [currentTime, setCurrentTime] = useState(new Date())
  const [volume, setVolume] = useState(50)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Load ads from localStorage on init
  useEffect(() => {
    try {
      const stored = localStorage.getItem(ADS_KEY)
      setAds(stored ? JSON.parse(stored) : [])
    } catch {
      setAds([])
    }
  }, [])

  // Save ads to localStorage
  function saveAds(nextAds: Ad[]) {
    setAds(nextAds)
    localStorage.setItem(ADS_KEY, JSON.stringify(nextAds))
  }

  // Timer for scheduled ads: checks every second
  useEffect(() => {
    if (adPlaying || !ads.length) return
    const timer = setInterval(() => {
      const now = new Date()
      const dueAd = ads.find((ad) => !ad.playedAt && ad.scheduledTime && new Date(ad.scheduledTime) <= now)
      if (dueAd) {
        setCurrentAd(dueAd)
        setAdPlaying(true)
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [ads, adPlaying])

  // Called when ad finishes playback
  function handleAdEnd() {
    if (!currentAd) return
    const updatedAds = ads.map((ad) => (ad.id === currentAd.id ? { ...ad, playedAt: new Date().toISOString() } : ad))
    saveAds(updatedAds)
    setAdPlaying(false)
    setCurrentAd(null)
  }

  const [adForm, setAdForm] = useState({
    title: "",
    description: "",
    file: null as File | null,
    scheduledTime: "",
  })

  function handleCreateAd() {
    if (!adForm.title || !adForm.scheduledTime) return

    const newAd: Ad = {
      id: Date.now().toString(),
      title: adForm.title,
      description: adForm.description,
      fileUrl: adForm.file ? URL.createObjectURL(adForm.file) : "",
      scheduledTime: new Date(`${new Date().toDateString()} ${adForm.scheduledTime}`).toISOString(),
      createdAt: new Date().toISOString(),
    }

    saveAds([...ads, newAd])
    setAdForm({ title: "", description: "", file: null, scheduledTime: "" })
    setShowAdModal(false)
  }

  function deleteAd(adId: string) {
    saveAds(ads.filter((ad) => ad.id !== adId))
  }

  return (
    <div className="min-h-screen bg-zinc-900 text-white flex flex-col">
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-64 bg-zinc-800 p-6 flex flex-col">
          {/* Logo */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-green-500">RadioStream</h1>
          </div>

          {/* Navigation */}
          <nav className="mb-8">
            <div className="space-y-2">
              <div className="flex items-center space-x-3 text-green-500 font-medium">
                <div className="w-6 h-6 bg-green-500 rounded flex items-center justify-center">
                  <div className="w-2 h-2 bg-zinc-900 rounded"></div>
                </div>
                <span>Home</span>
              </div>
              <div className="flex items-center space-x-3 text-zinc-400 hover:text-white cursor-pointer">
                <div className="w-6 h-6"></div>
                <span>History</span>
              </div>
            </div>
          </nav>

          {/* Scheduled Ads Section */}
          <div className="flex-1">
            <h2 className="text-lg font-semibold mb-4">Anuncios Programados</h2>

            <button
              onClick={() => setShowAdModal(true)}
              className="w-full bg-green-500 hover:bg-green-600 text-black font-medium py-2 px-4 rounded-lg flex items-center justify-center space-x-2 mb-4 transition-colors"
            >
              <Plus size={16} />
              <span>Programar Anuncio</span>
            </button>

            {/* Ads List */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {ads
                .filter((ad) => !ad.playedAt)
                .map((ad) => (
                  <div key={ad.id} className="bg-zinc-700 p-3 rounded-lg group hover:bg-zinc-600 transition-colors">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{ad.title}</p>
                        <p className="text-zinc-400 text-xs">
                          {new Date(ad.scheduledTime).toLocaleTimeString("es-ES", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteAd(ad.id)}
                        className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-red-400 transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="p-6 bg-zinc-800/50">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Explora Emisoras</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400" size={16} />
                <input
                  type="text"
                  placeholder="Buscar emisoras..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-zinc-700 text-white pl-10 pr-4 py-2 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>
          </header>

          {/* Station Grid */}
          <div className="flex-1 p-6 overflow-y-auto">
            <StationList
              onSelect={(station) => {
                setSelectedStation(station)
                setIsPlaying(true)
              }}
              selectedStation={selectedStation}
              searchQuery={searchQuery}
            />
          </div>
        </div>
      </div>

      {/* Bottom Player Bar */}
      <div className="h-20 bg-zinc-800 border-t border-zinc-700 px-6 flex items-center justify-between">
        {/* Left - Current Station Info */}
        <div className="flex items-center space-x-4 w-1/3">
          {selectedStation && (
            <>
              <div className="w-12 h-12 bg-zinc-700 rounded overflow-hidden">
                {selectedStation.favicon && (
                  <img
                    src={selectedStation.favicon || "/placeholder.svg"}
                    alt={selectedStation.name}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div>
                <p className="font-medium text-sm">{selectedStation.name}</p>
                <p className="text-zinc-400 text-xs">{selectedStation.country}</p>
              </div>
            </>
          )}
        </div>

        {/* Center - Player Controls */}
        <div className="flex items-center space-x-4">
          <button className="text-zinc-400 hover:text-white transition-colors">
            <SkipBack size={20} />
          </button>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-10 h-10 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center text-black transition-colors"
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <button className="text-zinc-400 hover:text-white transition-colors">
            <SkipForward size={20} />
          </button>
        </div>

        {/* Right - Volume and Clock */}
        <div className="flex items-center space-x-4 w-1/3 justify-end">
          <div className="flex items-center space-x-2">
            <Volume2 size={16} className="text-zinc-400" />
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-20 accent-green-500"
            />
          </div>
          <div className="text-sm font-mono text-zinc-400">{currentTime.toLocaleTimeString("es-ES")}</div>
        </div>
      </div>

      {/* Ad Scheduling Modal */}
      {showAdModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-zinc-800 rounded-lg p-6 w-96 max-w-[90vw]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Programar un nuevo anuncio</h3>
              <button onClick={() => setShowAdModal(false)} className="text-zinc-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Título del anuncio</label>
                <input
                  type="text"
                  value={adForm.title}
                  onChange={(e) => setAdForm({ ...adForm, title: e.target.value })}
                  className="w-full bg-zinc-700 text-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Ej: Promo Verano 2025"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Descripción</label>
                <textarea
                  value={adForm.description}
                  onChange={(e) => setAdForm({ ...adForm, description: e.target.value })}
                  className="w-full bg-zinc-700 text-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 h-20 resize-none"
                  placeholder="Descripción del anuncio..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Archivo MP3</label>
                <div className="border-2 border-dashed border-zinc-600 rounded-lg p-4 text-center hover:border-green-500 transition-colors cursor-pointer">
                  <Upload size={24} className="mx-auto mb-2 text-zinc-400" />
                  <p className="text-sm text-zinc-400">Arrastra tu archivo MP3 aquí o haz clic para seleccionar</p>
                  <input
                    type="file"
                    accept=".mp3,audio/mp3"
                    onChange={(e) => setAdForm({ ...adForm, file: e.target.files?.[0] || null })}
                    className="hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Hora de reproducción</label>
                <input
                  type="time"
                  value={adForm.scheduledTime}
                  onChange={(e) => setAdForm({ ...adForm, scheduledTime: e.target.value })}
                  className="w-full bg-zinc-700 text-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowAdModal(false)}
                className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-white py-2 px-4 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateAd}
                className="flex-1 bg-green-500 hover:bg-green-600 text-black font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Guardar Anuncio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Radio Player Component */}
      <div className="hidden">
        <RadioPlayer
          station={selectedStation}
          ad={adPlaying ? currentAd : null}
          onAdEnd={handleAdEnd}
          isPlaying={isPlaying}
        />
      </div>
    </div>
  )
}
