export interface LoginRequestDto {
  email: string
  passwd: string
}

export interface LoginResponseDto {
  result: string
  msg: string
  nickName: string
  accessToken: string
}

export interface LogoutResponseDto {
  result: string
  message: string
}

export interface JoinRequestDto extends LoginRequestDto {
  memberName: string
  phone: string
  nickName: string
  zipCode: string
  address: string
  addressDetail: string
}

export interface JoinResponseDto {
  result: string
  msg: string
}
