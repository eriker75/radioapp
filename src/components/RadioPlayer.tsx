"use client"

import { useEffect, useRef, useState } from "react"

import type { Station } from "../types/Station";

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
  volume?: number
  testAd?: Ad | null
  onTestAdEnd?: () => void
}

export default function RadioPlayer({
  station,
  ad,
  onAdEnd,
  isPlaying = false,
  volume = 50,
  testAd,
  onTestAdEnd,
}: RadioPlayerProps) {
  const radioRef = useRef<HTMLAudioElement | null>(null)
  const adRef = useRef<HTMLAudioElement | null>(null)
  const testAdRef = useRef<HTMLAudioElement | null>(null)
  const lastPlayedTestAdId = useRef<string | null>(null)
  const wasPlayingBeforeAd = useRef<boolean>(false)

  // GENERALIZED FALLBACK SOURCES
  const [audioSrcIndex, setAudioSrcIndex] = useState(0)
  function getSources(station: Station | null): string[] {
    if (!station) return []
    const all = [station.url_resolved, station.url].filter(Boolean)
    return Array.from(new Set(all)).filter((x): x is string => Boolean(x))
  }
  const sources = getSources(station)

  // Reset source index if station changes
  useEffect(() => {
    setAudioSrcIndex(0)
    wasPlayingBeforeAd.current = false
  }, [station?.stationuuid])

  // Volumen
  useEffect(() => {
    const volumeLevel = volume / 100
    if (radioRef.current) radioRef.current.volume = volumeLevel
    if (adRef.current) adRef.current.volume = volumeLevel
    if (testAdRef.current) testAdRef.current.volume = volumeLevel
  }, [volume])

  // Play/Pause radio
  useEffect(() => {
    if (radioRef.current && station && !ad && !testAd) {
      if (isPlaying) {
        radioRef.current.play().catch(() => {})
      } else {
        radioRef.current.pause()
      }
    }
  }, [isPlaying, station, ad, testAd, audioSrcIndex])

  // Handle fallback error switching
  useEffect(() => {
    const radio = radioRef.current
    if (!radio || !station) return
    function onError() {
      if (audioSrcIndex < sources.length - 1) {
        setAudioSrcIndex(i => i + 1)
      } else {
        // Log last failure
        // eslint-disable-next-line no-console
        console.error(`[RadioPlayer] All sources failed for ${station ? station.name : "unknown station"}:`, sources)
      }
    }
    radio.addEventListener("error", onError)
    return () => { radio.removeEventListener("error", onError) }
  }, [audioSrcIndex, station?.stationuuid])

  // If source changes and isPlaying, trigger play()
  useEffect(() => {
    if (
      isPlaying &&
      station &&
      !ad && !testAd &&
      radioRef.current
    ) {
      radioRef.current.load()
      radioRef.current.play().catch(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioSrcIndex])

  // Pausar radio cuando inicia un anuncio y recordar estado
  useEffect(() => {
    if ((ad || testAd) && radioRef.current && !radioRef.current.paused) {
      wasPlayingBeforeAd.current = true
      radioRef.current.pause()
    }
  }, [ad, testAd])

  // Manejar anuncios programados
  useEffect(() => {
    if (ad && adRef.current) {
      const handleAdEnded = () => onAdEnd()
      adRef.current.addEventListener("ended", handleAdEnded)
      adRef.current.load()
      adRef.current.play().catch(() => {})
      return () => { adRef.current?.removeEventListener("ended", handleAdEnded) }
    }
  }, [ad, onAdEnd])

  // Manejar anuncios de prueba
  useEffect(() => {
    if (testAd && testAdRef.current && onTestAdEnd && testAd.id !== lastPlayedTestAdId.current) {
      lastPlayedTestAdId.current = testAd.id
      const handleTestAdEnded = () => onTestAdEnd()
      const handleTestAdError = () => setTimeout(onTestAdEnd, 100)
      testAdRef.current.addEventListener("ended", handleTestAdEnded)
      testAdRef.current.addEventListener("error", handleTestAdError)
      // Fallback por duración
      let durationTimeout: NodeJS.Timeout | null = null
      const setupDurationFallback = () => {
        if (testAdRef.current && testAdRef.current.duration > 0 && isFinite(testAdRef.current.duration)) {
          durationTimeout = setTimeout(() => {
            onTestAdEnd()
          }, (testAdRef.current.duration * 1000) + 500)
        }
      }
      testAdRef.current.addEventListener("loadedmetadata", setupDurationFallback)
      testAdRef.current.load()
      testAdRef.current.play()
        .then(setupDurationFallback)
        .catch(() => {})
      return () => {
        testAdRef.current?.removeEventListener("ended", handleTestAdEnded)
        testAdRef.current?.removeEventListener("error", handleTestAdError)
        testAdRef.current?.removeEventListener("loadedmetadata", setupDurationFallback)
        if (durationTimeout) clearTimeout(durationTimeout)
      }
    }
  }, [testAd, onTestAdEnd])

  // Limpiar ID de test ad cuando no hay test ad
  useEffect(() => {
    if (!testAd) lastPlayedTestAdId.current = null
  }, [testAd])

  // Resumir radio después de ad/testAd (verificado con working)
  useEffect(() => {
    if (!ad && !testAd && station && radioRef.current && wasPlayingBeforeAd.current) {
      const resumeTimeout = setTimeout(() => {
        if (radioRef.current && station) {
          radioRef.current.play()
            .then(() => { wasPlayingBeforeAd.current = false })
            .catch(() => {
              setTimeout(() => { radioRef.current?.play().catch(() => {}) }, 1000)
            })
        }
      }, 100)
      return () => clearTimeout(resumeTimeout)
    }
  }, [ad, testAd, station])

  return (
    <div className="hidden">
      {ad && <audio ref={adRef} src={ad.fileUrl} />}
      {testAd && <audio ref={testAdRef} src={testAd.fileUrl} />}
      {station && sources[audioSrcIndex] && (
        <audio ref={radioRef} src={sources[audioSrcIndex]} preload="none" />
      )}
    </div>
  )
}