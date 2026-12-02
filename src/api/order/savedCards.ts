import { api } from '../../api'
import type { OrderSheetData } from './orderSheet'

export interface SavedCard {
  cardId: number
  cardName: string
  maskedCardNumber: string
}

function displayCard({ cardId, cardName, maskedCardNumber }: SavedCard): SavedCard {
  return { cardId, cardName, maskedCardNumber }
}

export async function fetchDefaultSavedCard(signal: AbortSignal): Promise<SavedCard | null> {
  const { data } = await api.get<{ card: SavedCard | null }>('/api/card', { signal })
  if (!data || !('card' in data)) throw new Error('Invalid saved card response')
  return data.card ? displayCard(data.card) : null
}

export async function fetchSavedCards(signal: AbortSignal): Promise<SavedCard[]> {
  const { data } = await api.get<SavedCard[]>('/api/card/list', { signal })
  if (!Array.isArray(data)) throw new Error('Invalid saved card response')
  return data.map(displayCard)
}

export async function completeCardRegistration(sheet: OrderSheetData, customerKey: string, authKey: string) {
  if (!authKey || !customerKey || customerKey !== sheet.customerKey) {
    throw new Error('카드 등록 정보가 현재 주문서와 일치하지 않아요.')
  }

  const { variantId, optionId } = sheet.orderSheetProductDto
  const query = new URLSearchParams({ variantId: String(variantId), optionId: String(optionId), customerKey, authKey })
  const response = await fetch(`/api/toss/card/set/success?${query}`, {
    cache: 'no-store',
    credentials: 'same-origin',
    redirect: 'manual',
    signal: AbortSignal.timeout(10000),
  })
  // A successful registration redirects to the legacy order URL. Keep navigation in React.
  if (response.type !== 'opaqueredirect') throw new Error('카드 등록을 확인하지 못했어요.')
}
