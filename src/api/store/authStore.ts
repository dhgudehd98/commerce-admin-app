import { create } from 'zustand'

interface AuthState {
  accessToken: string | null
  nickname: string | null
  setNickname: (nickname:string) => void
  setAccessToken: (token: string) => void
  getAccessToken: () => string | null
  refreshAccessToken: () => Promise<string>
  clear: (showAlert?:boolean) => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  nickname: null,

  setAccessToken: (token: string) => set({ accessToken: token }), // 여기에서 zustand 메모리에 accessToken에 대한 값 저장 
  setNickname : (nickname:string) => set({nickname}),

  getAccessToken: () => get().accessToken,

  refreshAccessToken: async (): Promise<string> => {
    const res = await fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include',
    })

    // RefreshToken에 대한값도 만료기간이 되었을 때 해당 에러 발생 
    if(!res.ok){
        throw new Error('Refresh Token is Unvalid');
    }
    const data = await res.json()
    const newToken = data.accessToken
    if (typeof newToken !== 'string' || !newToken) throw new Error('Missing access token')
  
    set({ accessToken: newToken, nickname: data.nickname ?? null })
    return newToken
  },

  clear: (showAlert : boolean = false) => {
    set({ accessToken: null, nickname: null })
    if (showAlert){
      alert("세션이 만료되었습니다. 다시 로그인해주세요.");
    }
    window.location.href = '/auth'
  },
}))