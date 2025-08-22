"use client"

import { useEffect, useState } from "react"

function pad(n: number) {
  return String(n).padStart(2, "0")
}

export default function Clock() {
  const [now, setNow] = useState(new Date())
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const interval = setInterval(() => {
      setNow(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  if (!mounted) {
    // Prevent rendering the clock on the server and initial paint
    return null
  }

  const hh = pad(now.getHours())
  const mm = pad(now.getMinutes())
  const ss = pad(now.getSeconds())

  return (
    <div className="fixed bottom-4 right-4 rounded-lg px-4 py-2 bg-secondary text-foreground font-mono shadow-lg text-lg tracking-widest border border-border">
      {hh}:{mm}:{ss}
    </div>
  )
}
