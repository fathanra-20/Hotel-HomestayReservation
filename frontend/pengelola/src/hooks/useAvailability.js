import { useCallback, useEffect, useState } from 'react'
import { getAvailability, listRoomTypes } from '../services/availabilityService'

export default function useAvailability({ startDate, days = 14, roomTypeId }) {
  const [data, setData] = useState({ rooms: [], reservations: [] })
  const [roomTypes, setRoomTypes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const retry = useCallback(() => setReloadKey((value) => value + 1), [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        const next = await getAvailability({ startDate, days, roomTypeId })
        if (!cancelled) {
          setData(next)
          setRoomTypes(await listRoomTypes())
        }
      } catch {
        if (!cancelled) {
          setError('Gagal memuat ketersediaan kamar.')
          setData({ rooms: [], reservations: [] })
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [startDate, days, roomTypeId, reloadKey])

  return { data, roomTypes, loading, error, retry }
}
