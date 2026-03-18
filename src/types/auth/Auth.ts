export interface LoginResponseDto{
    result:string
    token:string
    message:string
}

export interface LoginRequestDto{
    email:string
    password:string
}