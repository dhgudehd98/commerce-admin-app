import { create } from 'zustand'

interface AuthState {
  accessToken: string | null
  nickname: string | null
  sessionReady: boolean
  setSession: (accessToken: string, nickname: string | null) => void
  getAccessToken: () => string | null
  refreshAccessToken: () => Promise<string>
  clear: () => void
}

let refreshing: Promise<string> | undefined
let sessionVersion = 0

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  nickname: null,
  sessionReady: false,

  setSession: (accessToken, nickname) => {
    sessionVersion++
    set({ accessToken, nickname, sessionReady: true })
  },

  getAccessToken: () => get().accessToken,

  refreshAccessToken: () => {
    if (refreshing) return refreshing
    const version = sessionVersion

    refreshing = fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include',
      signal: AbortSignal.timeout(10000),
    }).then(async (response) => {
      if (!response.ok) throw new Error('세션을 갱신하지 못했어요.')
      const data = await response.json()
      if (typeof data.accessToken !== 'string' || !data.accessToken) {
        throw new Error('갱신 응답에 토큰이 없어요.')
      }
      if (sessionVersion !== version) throw new Error('로그인 상태가 변경됐어요.')

      get().setSession(data.accessToken, data.nickname ?? null)
      return data.accessToken
    }).finally(() => {
      refreshing = undefined
      if (!get().sessionReady) set({ sessionReady: true })
    })

    return refreshing
  },

  clear: () => {
    sessionVersion++
    set({ accessToken: null, nickname: null, sessionReady: true })
  },
}))
