import { useAuthStore } from '../store/authStore'

interface ChatResponse {
  response?: string | null
  error?: { errorMessage?: string }
  chatbotError?: { errorMessage?: string }
}

function authorization() {
  const accessToken = useAuthStore.getState().accessToken
  if (!accessToken) throw new Error('로그인 후 이용해 주세요.')

  return `Bearer ${accessToken}`
}

export type Message = { role: 'user' | 'assistant'; text: string }

export async function loadChatHistory(signal: AbortSignal): Promise<Message[]> {
  const response = await fetch('/api/chat', {
    credentials: 'omit',
    cache: 'no-store',
    headers: { Authorization: authorization() },
    signal,
  })
  if (response.status === 401) throw new Error('로그인이 만료됐어요. 다시 로그인해 주세요.')
  const data: unknown = response.ok ? await response.json() : null
  if (!Array.isArray(data)) throw new Error('대화 내역을 불러오지 못했어요.')
  return data.map((item) => {
    if (!['USER', 'ASSISTANT'].includes(item?.role) || typeof item.content !== 'string') {
      throw new Error('대화 내역을 불러오지 못했어요.')
    }
    return { role: item.role === 'USER' ? 'user' : 'assistant', text: item.content }
  })
}

export async function sendChatMessage(currentMessage: string, signal: AbortSignal) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    credentials: 'omit',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authorization(),
    },
    body: JSON.stringify({ chatType: 'REVIEW', currentMessage, llmModel: 'gpt-4o' }),
    signal,
  })
  if (response.status === 401) throw new Error('로그인이 만료됐어요. 다시 로그인해 주세요.')
  const data: ChatResponse | null = await response.json().catch(() => null)
  const error = data?.error ?? data?.chatbotError
  if (!response.ok || error || !data?.response?.trim()) {
    throw new Error(error?.errorMessage || '챗봇 응답을 받지 못했어요.')
  }
  return data.response
}
