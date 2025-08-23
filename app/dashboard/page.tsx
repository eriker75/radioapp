"use client"
import type React from "react"
import { useRef, useState, useEffect } from "react"
import Link from "next/link"
import { Upload, Trash2, Calendar, Clock, Music, ArrowLeft, ImageIcon } from "lucide-react"

interface Ad {
  id: string
  title: string
  description: string
  fileUrl: string
  bannerUrl?: string // Added banner URL field
  scheduledTime: string
  createdAt: string
  playedAt?: string
}

const ADS_KEY = "radioapp_ads_v1"

export default function Dashboard() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [scheduledTime, setScheduledTime] = useState("")
  const [ads, setAds] = useState<Ad[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const bannerInputRef = useRef<HTMLInputElement>(null) // Added banner input ref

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!fileInputRef.current?.files?.[0]) return

    const audioFile = fileInputRef.current.files[0]
    const bannerFile = bannerInputRef.current?.files?.[0] // Get banner file

    const audioReader = new FileReader()
    audioReader.onload = () => {
      const fileUrl = audioReader.result as string

      if (bannerFile) {
        const bannerReader = new FileReader()
        bannerReader.onload = () => {
          const bannerUrl = bannerReader.result as string
          createAd(fileUrl, bannerUrl)
        }
        bannerReader.readAsDataURL(bannerFile)
      } else {
        createAd(fileUrl)
      }
    }
    audioReader.readAsDataURL(audioFile)
  }

  function createAd(fileUrl: string, bannerUrl?: string) {
    const newAd: Ad = {
      id: `${Date.now()}`,
      title,
      description,
      fileUrl,
      bannerUrl,
      scheduledTime,
      createdAt: new Date().toISOString(),
    }
    saveAds([newAd, ...ads])
    setTitle("")
    setDescription("")
    setScheduledTime("")
    if (fileInputRef.current) fileInputRef.current.value = ""
    if (bannerInputRef.current) bannerInputRef.current.value = ""
  }

  function deleteAd(id: string) {
    const next = ads.filter((ad) => ad.id !== id)
    saveAds(next)
  }

  const pendingAds = ads.filter((ad) => !ad.playedAt)
  const playedAds = ads.filter((ad) => ad.playedAt)

  return (
    <div className="min-h-screen bg-zinc-900 text-white">
      <header className="bg-zinc-800 border-b border-zinc-700">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
                <ArrowLeft size={20} />
                <span className="hidden md:inline">Volver al Radio</span>
              </Link>
              <div className="h-6 w-px bg-zinc-600"></div>
              <h1 className="text-xl md:text-2xl font-bold text-green-500">Dashboard Administrativo</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-zinc-400">
                <span className="hidden md:inline">Anuncios: </span>
                <span className="text-green-500 font-medium">{pendingAds.length} pendientes</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 md:gap-8">
          {/* Add New Ad Form */}
          <div className="bg-zinc-800 rounded-xl p-6 border border-zinc-700">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Music className="text-green-500" size={20} />
              </div>
              <h2 className="text-xl font-semibold">Crear Nuevo Anuncio</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2 text-zinc-300">Archivo de Audio (MP3)</label>
                <div className="relative">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".mp3,audio/*"
                    required
                    className="block w-full border border-zinc-600 bg-zinc-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-green-500 file:text-black file:font-medium hover:file:bg-green-600 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-zinc-300">
                  Banner del Anuncio (Opcional)
                  <span className="text-xs text-zinc-400 ml-2">JPG, PNG - Se mostrará durante la reproducción</span>
                </label>
                <div className="relative">
                  <input
                    ref={bannerInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,image/*"
                    className="block w-full border border-zinc-600 bg-zinc-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-green-500 file:text-black file:font-medium hover:file:bg-green-600 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-zinc-300">Título del Anuncio</label>
                <input
                  type="text"
                  placeholder="Ej: Promoción Especial Verano 2025"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="block w-full border border-zinc-600 bg-zinc-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent placeholder-zinc-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-zinc-300">Descripción</label>
                <textarea
                  placeholder="Descripción detallada del anuncio..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="block w-full border border-zinc-600 bg-zinc-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent h-24 resize-none placeholder-zinc-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-zinc-300">Fecha y Hora Programada</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400" size={16} />
                  <input
                    type="datetime-local"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    required
                    className="block w-full border border-zinc-600 bg-zinc-700 text-white pl-10 pr-3 py-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-green-500 hover:bg-green-600 text-black font-medium rounded-lg px-4 py-3 transition-colors flex items-center justify-center gap-2"
              >
                <Upload size={16} />
                Programar Anuncio
              </button>
            </form>
          </div>

          {/* Ads List */}
          <div className="bg-zinc-800 rounded-xl p-6 border border-zinc-700">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <Clock className="text-green-500" size={20} />
                </div>
                <h2 className="text-xl font-semibold">Anuncios Programados</h2>
              </div>
              <span className="bg-zinc-700 text-zinc-300 px-3 py-1 rounded-full text-sm">
                {pendingAds.length} pendientes
              </span>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {pendingAds.length === 0 && (
                <div className="text-center py-12 text-zinc-400">
                  <Music size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium mb-2">No hay anuncios programados</p>
                  <p className="text-sm">Crea tu primer anuncio usando el formulario</p>
                </div>
              )}

              {pendingAds.map((ad) => (
                <div
                  key={ad.id}
                  className="bg-zinc-700 rounded-lg p-4 border border-zinc-600 hover:border-zinc-500 transition-colors group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white truncate">{ad.title}</h3>
                      <p className="text-sm text-zinc-300 mt-1 line-clamp-2">{ad.description}</p>

                      {ad.bannerUrl && (
                        <div className="mt-3">
                          <div className="flex items-center gap-2 mb-2">
                            <ImageIcon size={14} className="text-blue-400" />
                            <span className="text-xs text-blue-400 font-medium">Banner incluido</span>
                          </div>
                          <div className="w-full h-20 bg-zinc-800 rounded-lg overflow-hidden">
                            <img
                              src={ad.bannerUrl || "/placeholder.svg"}
                              alt={`Banner de ${ad.title}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-4 mt-3 text-xs text-zinc-400">
                        <div className="flex items-center gap-1">
                          <Calendar size={12} />
                          <span>{new Date(ad.scheduledTime).toLocaleDateString("es-ES")}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={12} />
                          <span>
                            {new Date(ad.scheduledTime).toLocaleTimeString("es-ES", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-[10px] font-medium">
                          PENDIENTE
                        </span>
                      </div>
                    </div>
                    <button
                      className="text-zinc-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1"
                      onClick={() => deleteAd(ad.id)}
                      title="Eliminar anuncio"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <audio
                    src={ad.fileUrl}
                    controls
                    className="w-full h-8 mt-3"
                    preload="none"
                    style={{ filter: "invert(1) hue-rotate(180deg)" }}
                  />
                </div>
              ))}
            </div>

            {playedAds.length > 0 && (
              <div className="mt-8 pt-6 border-t border-zinc-600">
                <h3 className="text-lg font-semibold mb-4 text-zinc-300">Historial de Anuncios Reproducidos</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {playedAds.slice(0, 5).map((ad) => (
                    <div key={ad.id} className="bg-zinc-800 rounded-lg p-3 border border-zinc-600">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-zinc-300 truncate">{ad.title}</p>
                          <p className="text-xs text-zinc-500">
                            Reproducido: {ad.playedAt ? new Date(ad.playedAt).toLocaleString("es-ES") : "N/A"}
                          </p>
                        </div>
                        <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-[10px] font-medium">
                          ✓ REPRODUCIDO
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
