import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from './api/store/authStore'

export const api = axios.create({
  baseURL: '',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// 요청 전 - accessToken 자동 헤더 추가
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const accessToken = useAuthStore.getState().getAccessToken()
  if (accessToken) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

// 응답 후 - 401 시 토큰 갱신 후 재시도
let refreshing: Promise<string> | null = null

api.interceptors.response.use(
  (res) => res,
  async (err: AxiosError) => {
    const original = err.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined

    if (!original) return Promise.reject(err)

    if (err.response?.status === 401 && !original._retry) {
      console.log('response : ');
      original._retry = true

      try {
        if (!refreshing) {
          refreshing = useAuthStore.getState().refreshAccessToken()
        }
        const newToken = await refreshing
        refreshing = null

        useAuthStore.getState().setAccessToken(newToken)

        original.headers = original.headers ?? {}
        original.headers.Authorization = `Bearer ${newToken}`
        return api(original)
      } catch (e) {
        console.log('interceptor 실행 ');
        refreshing = null
        useAuthStore.getState().clear(true)
        return Promise.reject(e)
      }
    }

    return Promise.reject(err)
  }
)