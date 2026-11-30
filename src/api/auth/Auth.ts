import axios from 'axios'
import { useAuthStore } from '../store/authStore'
import type {
  JoinRequestDto,
  JoinResponseDto,
  LoginRequestDto,
  LoginResponseDto,
  LogoutResponseDto
} from '../../types/auth/Auth'

// 로그인
export const loginApi = async (body: LoginRequestDto): Promise<LoginResponseDto> => {
  const { data } = await axios.post<LoginResponseDto>('/api/auth/login', body, { withCredentials: true, timeout: 10000 })
  return data
}

// 로그아웃 
export const logoutApi = async (): Promise<LogoutResponseDto> => {
  const accessToken = useAuthStore.getState().getAccessToken()
  const { data } = await axios.post<LogoutResponseDto>('/api/auth/logout', {}, {
    withCredentials: true,
    headers: {
      Authorization: `Bearer ${accessToken}`  // 로그아웃 시 , refresh 안되게 Header 값 직접 설정 
    }
  })
  return data
}

export const joinApi = async (body: JoinRequestDto): Promise<JoinResponseDto> => {
  const { data } = await axios.post<JoinResponseDto>('/api/auth/join', body, { timeout: 10000 })
  return data
}
