import { useEffect, useState } from 'react'

export function useCountdown() {
  const [remainingMs, setRemainingMs] = useState(0)

  useEffect(() => {
    if (remainingMs <= 0) return

    const timer = window.setInterval(() => {
      setRemainingMs((prev) => Math.max(0, prev - 1000))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [remainingMs > 0])

  const totalSeconds = Math.ceil(remainingMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  return {
    remainingMs,
    isExpired: remainingMs === 0,
    formatted,
    start: (durationMs: number) => setRemainingMs(Math.max(0, durationMs)),
    reset: () => setRemainingMs(0),
  }
}
