"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import StationList from "../components/StationList"
import RadioPlayer from "../components/RadioPlayer"
import Clock from "../components/Clock"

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
  const [adModalOpen, setAdModalOpen] = useState(false)
  const [selectedStation, setSelectedStation] = useState<Station | null>(null)
  const [ads, setAds] = useState<Ad[]>([])
  const [adPlaying, setAdPlaying] = useState(false)
  const [currentAd, setCurrentAd] = useState<Ad | null>(null)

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

  // Handle new ad uploaded/deleted in modal
  function handleAdsChange(next: Ad[]) {
    saveAds(next)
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

  return (
    <div className="relative min-h-screen bg-background font-sans flex flex-col">
      <Clock />
      <header className="py-6 px-6 bg-secondary shadow-lg border-b border-border">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-foreground">Radio Online + Anuncios</h1>
          <Link
            href="/dashboard"
            className="bg-primary text-primary-foreground rounded-lg px-4 py-2 font-medium hover:bg-blue-600 transition-colors"
          >
            Gestión de Anuncios
          </Link>
        </div>
      </header>
      <main className="p-6 flex flex-col lg:flex-row gap-8 flex-1">
        <StationList onSelect={setSelectedStation} selectedStation={selectedStation} />
        <RadioPlayer station={selectedStation} ad={adPlaying ? currentAd : null} onAdEnd={handleAdEnd} />
      </main>
      <footer className="py-4 bg-secondary border-t border-border text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Radio APP | Demo
      </footer>
    </div>
  )
}
