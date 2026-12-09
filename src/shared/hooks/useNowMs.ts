import { useEffect, useState } from 'react'

export function useNowMs(refreshIntervalMs: number) {
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    if (refreshIntervalMs <= 0) {
      return
    }

    const timerId = window.setInterval(() => {
      setNowMs(Date.now())
    }, refreshIntervalMs)

    return () => window.clearInterval(timerId)
  }, [refreshIntervalMs])

  return nowMs
}

