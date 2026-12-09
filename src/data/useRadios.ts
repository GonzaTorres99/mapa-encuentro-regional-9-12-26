import { useEffect, useState } from 'react'
import { loadRadios } from './radios'
import type { Radio } from './radios'

export function useRadios() {
  const [radios, setRadios] = useState<Radio[]>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    loadRadios().then(rows => { if (active) setRadios(rows) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [attempt])
  function retry() {
    setFailed(false)
    setAttempt(current => current + 1)
  }
  return { radios, failed, retry }
}
export type RadioCatalog = ReturnType<typeof useRadios>
