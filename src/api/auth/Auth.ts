import { api } from './../../api'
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
  const { data } = await api.post<LogoutResponseDto>('/auth/logout')
  return data
}