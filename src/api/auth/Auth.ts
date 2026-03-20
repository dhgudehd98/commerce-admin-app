import { api } from './../../api'
import axios from 'axios'
import { useAuthStore } from '../store/authStore'
import type {
  LoginRequestDto,
  LoginResponseDto,
  LogoutResponseDto
} from '../../types/auth/Auth'

// 로그인
export const loginApi = async (body: LoginRequestDto): Promise<LoginResponseDto> => {
  const { data } = await api.post<LoginResponseDto>('/auth/login', body)
  return data
}

// 로그아웃 
export const logoutApi = async (): Promise<LogoutResponseDto> => {
  const accessToken = useAuthStore.getState().getAccessToken()
  const { data } = await axios.post<LogoutResponseDto>('/auth/logout', {}, {
    withCredentials: true,
    headers: {
      Authorization: `Bearer ${accessToken}`  // 로그아웃 시 , refresh 안되게 Header 값 직접 설정 
    }
  })
  return data
}