import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Outlet } from 'react-router-dom'
import { sendChatMessage } from '../api/chat/chat'
import './StorefrontChat.css'

export default function StorefrontChat() {
  const panel = useRef<HTMLDialogElement>(null)
  const panelId = useId()
  const titleId = useId()

  const request = useRef<AbortController | null>(null)
  const transcript = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([])
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => () => request.current?.abort(), [])

  useEffect(() => {
    const log = transcript.current
    if (log) log.scrollTop = log.scrollHeight
  }, [messages, error, pending])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || request.current) return

    const controller = new AbortController()
    request.current = controller
    setDraft('')
    setError('')
    setPending(true)
    setMessages((items) => [...items, { role: 'user', text }])
    try {
      const answer = await sendChatMessage(text, controller.signal)
      if (!controller.signal.aborted) {
        setMessages((items) => [...items, { role: 'assistant', text: answer }])
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error instanceof Error && error.message !== 'Failed to fetch'
          ? error.message
          : '챗봇 서버에 연결하지 못했어요.')
      }
    } finally {
      request.current = null
      if (!controller.signal.aborted) setPending(false)
    }
  }

  return (
    <>
      <Outlet />
      <button
        className="storefront-chat-launcher"
        type="button"
        aria-label="챗봇 열기"
        aria-haspopup="dialog"
        aria-controls={panelId}
        onClick={() => panel.current?.showModal()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3v-3a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2Z" />
          <path d="M8 10h8m-8 4h5" />
        </svg>
      </button>
      <dialog ref={panel} id={panelId} className="storefront-chat-panel" aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) panel.current?.close()
        }}
      >
        <div className="storefront-chat-body">
          <header>
            <h2 id={titleId}>상품 리뷰 챗봇</h2>
            <button type="button" aria-label="챗봇 닫기" onClick={() => panel.current?.close()}>×</button>
          </header>
          <div ref={transcript} className="storefront-chat-log" role="log" aria-label="대화 내역">
            {!messages.length && <p>상품명과 궁금한 점을 입력해 주세요.</p>}
            {messages.map(({ role, text }, index) => (
              <p key={index} className={`storefront-chat-message storefront-chat-message--${role}`}>
                <span className="storefront-chat-sender">{role === 'user' ? '나' : '챗봇'}</span>
                {text}
              </p>
            ))}
            {pending && <p role="status">답변을 준비하고 있어요…</p>}
            {error && <p role="alert">{error}</p>}
          </div>
          <form className="storefront-chat-form" onSubmit={submit}>
            <input aria-label="챗봇에 보낼 메시지" placeholder="메시지 입력" value={draft} maxLength={2000}
              onChange={(event) => setDraft(event.target.value)} />
            <button type="submit" disabled={pending || !draft.trim()}>전송</button>
          </form>
        </div>
      </dialog>
    </>
  )
}
