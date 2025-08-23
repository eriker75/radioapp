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
  const testAdPlayingRef = useRef<boolean>(false)
  const lastPlayedTestAdId = useRef<string | null>(null)
  const radioResumedAfterAd = useRef<boolean>(false)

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

  useEffect(() => {
    if (radioRef.current && station && !ad && !testAd) {
      if (isPlaying) {
        radioRef.current.play().catch(() => {})
      } else {
        radioRef.current.pause()
      }
    }
  }, [isPlaying, station, ad, testAd])

  // On ad start: pause radio audio
  useEffect(() => {
    if ((ad || testAd) && radioRef.current) {
      radioRef.current.pause()
    }
  }, [ad, testAd])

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

  // On ad change (if any): play ad audio, notify parent on ended
  useEffect(() => {
    if (testAd && testAdRef.current && onTestAdEnd && testAd.id !== lastPlayedTestAdId.current) {
      console.log("[v0] Starting test ad:", testAd.id)
      lastPlayedTestAdId.current = testAd.id
      testAdRef.current.load()
      testAdRef.current.play()

      const handler = () => {
        console.log("[v0] Test ad ended, calling onTestAdEnd")
        onTestAdEnd()
      }

      testAdRef.current.addEventListener("ended", handler)
      const currentTestAdAudio = testAdRef.current
      return () => {
        console.log("[v0] Cleaning up test ad event listener")
        currentTestAdAudio?.removeEventListener("ended", handler)
      }
    }
  }, [testAd, onTestAdEnd])

  useEffect(() => {
    if (!testAd) {
      lastPlayedTestAdId.current = null
    }
  }, [testAd])

  useEffect(() => {
    if (ad || testAd) {
      radioResumedAfterAd.current = false
      if (radioRef.current) {
        radioRef.current.pause()
      }
    }
  }, [ad, testAd])

  // On ad disappearance: resume radio audio if playing
  useEffect(() => {
    console.log(
      "[v0] RadioPlayer useEffect - ad:",
      !!ad,
      "testAd:",
      !!testAd,
      "isPlaying:",
      isPlaying,
      "station:",
      !!station,
      "radioResumed:",
      radioResumedAfterAd.current,
    )

    if (!ad && !testAd && radioRef.current && isPlaying && station && !radioResumedAfterAd.current) {
      console.log("[v0] Resuming radio after ad ended")
      radioResumedAfterAd.current = true
      radioRef.current.play().catch((error) => {
        console.log("[v0] Error resuming radio:", error.message)
        radioResumedAfterAd.current = false
      })
    }
  }, [ad, testAd, isPlaying, station])

  useEffect(() => {
    radioResumedAfterAd.current = false
  }, [station])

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
      {testAd && <audio ref={testAdRef} src={testAd.fileUrl} />}
      {station && <audio ref={radioRef} src={station.url_resolved} preload="none" />}
    </div>
  )
}
