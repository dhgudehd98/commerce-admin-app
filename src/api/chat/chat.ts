interface ChatResponse {
  response?: string | null
  error?: { errorMessage?: string }
  chatbotError?: { errorMessage?: string }
}

export async function sendChatMessage(currentMessage: string, signal: AbortSignal) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    credentials: 'omit',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chatType: 'REVIEW', currentMessage, llmModel: 'gpt-4o' }),
    signal,
  })
  const data: ChatResponse | null = await response.json().catch(() => null)
  const error = data?.error ?? data?.chatbotError
  if (!response.ok || error || !data?.response?.trim()) {
    throw new Error(error?.errorMessage || '챗봇 응답을 받지 못했어요.')
  }
  return data.response
}
