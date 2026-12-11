import { useEffect, useState } from 'react'
import { api } from '../../api'

export function useAdminQuery<T>(url: string) {
  const [result, setResult] = useState<{ url: string; version: number; data?: T; error?: string }>()
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const request = new AbortController()
    api.get<T>(url, { signal: request.signal }).then(({ data }) => {
      if (request.signal.aborted) return
      if (!data || typeof data !== 'object') throw new Error('Invalid JSON response')
      setResult({ url, version, data })
    }).catch(() => {
      if (!request.signal.aborted) setResult({ url, version, error: '데이터를 불러오지 못했습니다.' })
    })
    return () => request.abort()
  }, [url, version])

  return {
    ...(result?.url === url && result.version === version ? result : {}),
    reload: () => setVersion((value) => value + 1),
  }
}
