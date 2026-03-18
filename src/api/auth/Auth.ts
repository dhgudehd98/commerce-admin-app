import { api } from './../../api'
import type {
  LoginRequestDto,
  LoginResponseDto,
} from '../../types/auth/Auth'

// 로그인
export const loginApi = async (body: LoginRequestDto): Promise<LoginResponseDto> => {
  const { data } = await api.post<LoginResponseDto>('/auth/login', body)
  return data
}