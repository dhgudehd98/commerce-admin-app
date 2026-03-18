import { create } from 'zustand'

interface AuthState {
  accessToken: string | null
  setAccessToken: (token: string) => void
  getAccessToken: () => string | null
  refreshAccessToken: () => Promise<string>
  clear: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,

  setAccessToken: (token: string) => set({ accessToken: token }),

  getAccessToken: () => get().accessToken,

  refreshAccessToken: async (): Promise<string> => {
    const res = await fetch('/auth/refresh', {
      method: 'POST',
      credentials: 'include',
    })
    const data = await res.json()
    const newToken = data.token
    set({ accessToken: newToken })
    return newToken
  },

  clear: () => {
    set({ accessToken: null })
    window.location.href = '/auth/login'
  },
}))