// api/auction/Auction.ts
import { api } from '../../api'
import type { AuctionListPageResponseDto } from '../../types/auction/Auction'

export const AuctionListApi = async (
  page: number = 0,
  status?: string
): Promise<AuctionListPageResponseDto> => {
  const { data } = await api.get<AuctionListPageResponseDto>('/auction/list', {
    params: { page, status }
  })
  return data
}