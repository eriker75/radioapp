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

  // Manejar volumen
  useEffect(() => {
    const volumeLevel = volume / 100
    if (radioRef.current) {
      radioRef.current.volume = volumeLevel
    }
    if (adRef.current) {
      adRef.current.volume = volumeLevel
    }
    if (testAdRef.current) {
      testAdRef.current.volume = volumeLevel
    }
  }, [volume])

  // Manejar reproducción/pausa de radio (solo cuando no hay anuncios)
  useEffect(() => {
    if (radioRef.current && station && !ad && !testAd) {
      if (isPlaying) {
        console.log("[RadioPlayer] Playing radio:", station.name)
        radioRef.current.play().catch(console.error)
      } else {
        console.log("[RadioPlayer] Pausing radio:", station.name)
        radioRef.current.pause()
      }
    }
  }, [isPlaying, station, ad, testAd])

  // Pausar radio cuando inicia un anuncio y recordar estado
  useEffect(() => {
    if ((ad || testAd) && radioRef.current && !radioRef.current.paused) {
      console.log("[RadioPlayer] Pausing radio for ad/testAd")
      wasPlayingBeforeAd.current = true
      radioRef.current.pause()
    }
  }, [ad, testAd])

  // Manejar anuncios programados
  useEffect(() => {
    if (ad && adRef.current) {
      console.log("[RadioPlayer] Starting scheduled ad:", ad.id)
      
      const handleAdEnded = () => {
        console.log("[RadioPlayer] Scheduled ad ended:", ad.id)
        onAdEnd()
      }

      adRef.current.addEventListener("ended", handleAdEnded)
      adRef.current.load()
      adRef.current.play().catch(console.error)

      return () => {
        if (adRef.current) {
          adRef.current.removeEventListener("ended", handleAdEnded)
        }
      }
    }
  }, [ad, onAdEnd])

  // Manejar anuncios de prueba
  useEffect(() => {
    if (testAd && testAdRef.current && onTestAdEnd && testAd.id !== lastPlayedTestAdId.current) {
      console.log("[RadioPlayer] Starting test ad:", testAd.id)
      lastPlayedTestAdId.current = testAd.id

      const handleTestAdEnded = () => {
        console.log("[RadioPlayer] Test ad ended:", testAd.id)
        onTestAdEnd()
      }

      const handleTestAdError = (error: Event) => {
        console.error("[RadioPlayer] Test ad error:", error)
        // Si hay error, también llamamos onTestAdEnd para limpiar el estado
        setTimeout(() => onTestAdEnd(), 100)
      }

      // Configurar event listeners
      testAdRef.current.addEventListener("ended", handleTestAdEnded)
      testAdRef.current.addEventListener("error", handleTestAdError)
      
      // Fallback por duración
      let durationTimeout: NodeJS.Timeout | null = null
      
      const setupDurationFallback = () => {
        if (testAdRef.current && testAdRef.current.duration > 0 && isFinite(testAdRef.current.duration)) {
          console.log("[RadioPlayer] Setting up duration fallback:", testAdRef.current.duration)
          durationTimeout = setTimeout(() => {
            console.log("[RadioPlayer] Duration fallback triggered for test ad")
            onTestAdEnd()
          }, (testAdRef.current.duration * 1000) + 500) // 500ms margin
        }
      }

      testAdRef.current.addEventListener("loadedmetadata", setupDurationFallback)
      
      // Cargar y reproducir
      testAdRef.current.load()
      testAdRef.current.play()
        .then(() => {
          console.log("[RadioPlayer] Test ad playing successfully")
          setupDurationFallback() // Por si ya tiene metadata
        })
        .catch(console.error)

      return () => {
        if (testAdRef.current) {
          testAdRef.current.removeEventListener("ended", handleTestAdEnded)
          testAdRef.current.removeEventListener("error", handleTestAdError)
          testAdRef.current.removeEventListener("loadedmetadata", setupDurationFallback)
        }
        if (durationTimeout) {
          clearTimeout(durationTimeout)
        }
      }
    }
  }, [testAd, onTestAdEnd])

  // Limpiar ID de test ad cuando no hay test ad
  useEffect(() => {
    if (!testAd) {
      lastPlayedTestAdId.current = null
    }
  }, [testAd])

  // Reanudar radio después de anuncios
  useEffect(() => {
    // Si no hay anuncios y teníamos la radio reproduciéndose antes
    if (!ad && !testAd && station && radioRef.current && wasPlayingBeforeAd.current) {
      console.log("[RadioPlayer] Resuming radio after ad ended")
      
      // Pequeño delay para asegurar que los elementos de audio se han limpiado
      const resumeTimeout = setTimeout(() => {
        if (radioRef.current && station) {
          radioRef.current.play()
            .then(() => {
              console.log("[RadioPlayer] Radio resumed successfully")
              wasPlayingBeforeAd.current = false
            })
            .catch((error) => {
              console.error("[RadioPlayer] Error resuming radio:", error)
              // Reintentar una vez
              setTimeout(() => {
                if (radioRef.current) {
                  radioRef.current.play().catch(console.error)
                }
              }, 1000)
            })
        }
      }, 100)

      return () => clearTimeout(resumeTimeout)
    }
  }, [ad, testAd, station])

  // Reset cuando cambia la estación
  useEffect(() => {
    wasPlayingBeforeAd.current = false
  }, [station])

  return (
    <div className="hidden">
      {ad && <audio ref={adRef} src={ad.fileUrl} />}
      {testAd && <audio ref={testAdRef} src={testAd.fileUrl} />}
      {station && <audio ref={radioRef} src={station.url_resolved} preload="none" />}
    </div>
  )
}