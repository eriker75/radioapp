"use client"
import type React from "react"
import { useRef, useState, useEffect } from "react"
import Link from "next/link"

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

export default function Dashboard() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [scheduledTime, setScheduledTime] = useState("")
  const [ads, setAds] = useState<Ad[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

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
    const file = fileInputRef.current.files[0]
    const reader = new FileReader()
    reader.onload = () => {
      const fileUrl = reader.result as string
      const newAd: Ad = {
        id: `${Date.now()}`,
        title,
        description,
        fileUrl,
        scheduledTime,
        createdAt: new Date().toISOString(),
      }
      saveAds([newAd, ...ads])
      setTitle("")
      setDescription("")
      setScheduledTime("")
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
    reader.readAsDataURL(file)
  }

  function deleteAd(id: string) {
    const next = ads.filter((ad) => ad.id !== id)
    saveAds(next)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="py-6 px-6 bg-secondary shadow-lg border-b border-border">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-foreground">Dashboard - Gestión de Anuncios</h1>
          <Link
            href="/"
            className="bg-primary text-primary-foreground rounded-lg px-4 py-2 font-medium hover:bg-blue-600 transition-colors"
          >
            Volver al Radio
          </Link>
        </div>
      </header>

      <main className="p-6 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add New Ad Form */}
          <div className="bg-card rounded-lg p-6 border border-border">
            <h2 className="text-xl font-semibold mb-6 text-card-foreground">Crear Nuevo Anuncio</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Archivo de Audio</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".mp3,audio/*"
                  required
                  className="block w-full border border-border bg-input text-foreground p-3 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Título</label>
                <input
                  type="text"
                  placeholder="Título del anuncio"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="block w-full border border-border bg-input text-foreground p-3 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Descripción</label>
                <textarea
                  placeholder="Descripción del anuncio"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="block w-full border border-border bg-input text-foreground p-3 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent h-24 resize-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">Fecha y Hora Programada</label>
                <input
                  type="datetime-local"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  required
                  className="block w-full border border-border bg-input text-foreground p-3 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-primary text-primary-foreground rounded-lg px-4 py-3 font-medium hover:bg-blue-600 transition-colors"
              >
                Crear Anuncio
              </button>
            </form>
          </div>

          {/* Ads List */}
          <div className="bg-card rounded-lg p-6 border border-border">
            <h2 className="text-xl font-semibold mb-6 text-card-foreground">Anuncios Programados ({ads.length})</h2>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {ads.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No hay anuncios programados</p>
                </div>
              )}
              {ads.map((ad) => (
                <div key={ad.id} className="bg-secondary rounded-lg p-4 border border-border">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-card-foreground">{ad.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{ad.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span>📅 {new Date(ad.scheduledTime).toLocaleString()}</span>
                        {ad.playedAt && (
                          <span className="px-2 py-1 bg-green-600 text-white rounded-full text-[10px]">
                            ✓ Reproducido
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      className="text-red-400 hover:text-red-300 font-bold text-xl px-2 transition-colors"
                      onClick={() => deleteAd(ad.id)}
                      title="Eliminar anuncio"
                    >
                      ×
                    </button>
                  </div>
                  <audio
                    src={ad.fileUrl}
                    controls
                    className="w-full h-8"
                    preload="none"
                    style={{ filter: "invert(1) hue-rotate(180deg)" }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
