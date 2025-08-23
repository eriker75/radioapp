"use client"

import { useEffect, useRef } from "react"

interface Station {
  uuid: string
  name: string
  favicon: string
  url_resolved: string
  country: string
  tags: string[] | string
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

interface RadioPlayerProps {
  station: Station | null
  ad: Ad | null
  onAdEnd: () => void
  isPlaying?: boolean
}

export default function RadioPlayer({ station, ad, onAdEnd, isPlaying = false }: RadioPlayerProps) {
  const radioRef = useRef<HTMLAudioElement | null>(null)
  const adRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (radioRef.current && station && !ad) {
      if (isPlaying) {
        radioRef.current.play().catch(() => {})
      } else {
        radioRef.current.pause()
      }
    }
  }, [isPlaying, station, ad])

  // On ad start: pause radio audio
  useEffect(() => {
    if (ad && radioRef.current) {
      radioRef.current.pause()
    }
  }, [ad])

  // On ad change (if any): play ad audio, notify parent on ended
  useEffect(() => {
    if (ad && adRef.current) {
      adRef.current.load()
      adRef.current.play()
      // when ad ends, resume radio
      const handler = () => onAdEnd()
      adRef.current.addEventListener("ended", handler)
      // Fix: capture the ref's value so cleanup uses the correct node
      const currentAdAudio = adRef.current
      return () => currentAdAudio?.removeEventListener("ended", handler)
    }
  }, [ad, onAdEnd])

  // On ad disappearance: resume radio audio if playing
  useEffect(() => {
    if (!ad && radioRef.current && isPlaying) {
      radioRef.current.play().catch(() => {})
    }
  }, [ad, isPlaying])

  // Parse tags for robust handling (API may return string or array)
  function getTagArray(station: Station | null): string[] {
    if (!station?.tags) return []
    if (Array.isArray(station.tags)) return station.tags
    if (typeof station.tags === "string")
      return station.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    return []
  }

  return (
    <div className="hidden">
      {ad && <audio ref={adRef} src={ad.fileUrl} />}
      {station && <audio ref={radioRef} src={station.url_resolved} preload="none" />}
    </div>
  )
}
