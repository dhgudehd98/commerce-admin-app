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

// 인증 API의 응답은 각 화면에서 처리한다.
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
    if (error.response?.status !== 401 || !request || request._retry) throw error

    request._retry = true
    const { refreshAccessToken, getAccessToken, clear } = useAuthStore.getState()
    const previousToken = getAccessToken()
    try {
      await refreshAccessToken()
    } catch (refreshError) {
      if (getAccessToken() === previousToken) clear()
      throw refreshError
    }
    return api(request)
  },
)
