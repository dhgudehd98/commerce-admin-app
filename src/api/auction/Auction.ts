// api/auction/Auction.ts
import { api } from '../../api'
import type { AuctionListPageResponseDto, AuctionListResponseDto } from '../../types/auction/Auction'

// export const AuctionListApi = async (
//   page: number = 0,
//   sort?: string,
//   status?: string,
// ): Promise<AuctionListPageResponseDto> => {
//   const { data } = await api.get<AuctionListPageResponseDto>('/auction/list', {
//     params: { page,sort, status }
//   })
//   return data
// }

export const AuctionListApi = async (
  lastId?: number,
  sort?: string,
  status?: string,
): Promise<AuctionListResponseDto[]> => {
  const { data } = await api.get<AuctionListResponseDto[]>('/auction/list', {
    params: { lastId, sort, status }
  })
  return data
}