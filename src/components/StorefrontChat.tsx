import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Outlet } from 'react-router-dom'
import { loadChatHistory, sendChatMessage, type Message } from '../api/chat/chat'
import { useAuthStore } from '../api/store/authStore'
import './StorefrontChat.css'

function ChatMessage({ role, text }: Message) {
  return (
    <div className={`storefront-chat-message storefront-chat-message--${role}`}>
      {role === 'assistant' && (
        <svg className="storefront-chat-avatar" viewBox="0 0 32 32" aria-hidden="true">
          <rect x="6" y="9" width="20" height="15" rx="6" fill="white" />
          <path d="M16 6v4" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="16" r="1.6" />
          <circle cx="20" cy="16" r="1.6" />
        </svg>
      )}
      <div className="storefront-chat-content">
        <span className="storefront-chat-sender">{role === 'user' ? '나' : '챗봇'}</span>
        <p>{text}</p>
      </div>
    </div>
  )
}

export default function StorefrontChat() {
  const loggedIn = useAuthStore((state) => state.sessionReady && !!state.accessToken)
  return (
    <>
      <Outlet />
      <ChatPanel key={String(loggedIn)} loggedIn={loggedIn} />
    </>
  )
}

function ChatPanel({ loggedIn }: { loggedIn: boolean }) {
  const panel = useRef<HTMLDialogElement>(null)
  const panelId = useId()
  const titleId = useId()

  const request = useRef<AbortController | null>(null)
  const transcript = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [error, setError] = useState('')
  const [history, setHistory] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [pending, setPending] = useState(false)

  useEffect(() => () => request.current?.abort(), [])

  useEffect(() => {
    const log = transcript.current
    if (log) log.scrollTop = log.scrollHeight
  }, [messages, error, pending])

  async function restoreHistory() {
    if (!loggedIn || request.current) return
    const controller = new AbortController()
    request.current = controller
    setHistory('loading')
    setMessages([])
    setError('')
    try {
      const saved = await loadChatHistory(controller.signal)
      if (controller.signal.aborted) return
      setMessages(saved)
      setHistory('ready')
    } catch (cause) {
      if (controller.signal.aborted) return
      setHistory('failed')
      setError(cause instanceof Error && cause.message.includes('로그인')
        ? cause.message : '대화 내역을 불러오지 못했어요.')
    } finally {
      request.current = null
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = draft.trim()
    if (!loggedIn || history !== 'ready' || !text || request.current) return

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
      <button
        className="storefront-chat-launcher"
        type="button"
        aria-label="챗봇 열기"
        aria-haspopup="dialog"
        aria-controls={panelId}
        onClick={() => {
          panel.current?.showModal()
          void restoreHistory()
        }}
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
            {!loggedIn && <ChatMessage role="assistant" text="로그인 후 상품 리뷰 상담을 이용해 주세요." />}
            {loggedIn && history === 'loading' && <p role="status">이전 대화를 불러오고 있어요…</p>}
            {loggedIn && history === 'ready' && !messages.length && (
              <ChatMessage role="assistant" text="안녕하세요! 어떤 상품의 사이즈가 궁금하세요? 상품명과 원하는 핏을 알려주시면 실제 구매 후기를 참고해 안내해 드릴게요. 키와 몸무게는 선택 사항이에요." />
            )}
            {history === 'failed' && <button type="button" onClick={restoreHistory}>다시 불러오기</button>}
            {messages.map((message, index) => <ChatMessage key={index} {...message} />)}
            {pending && <div role="status"><ChatMessage role="assistant" text="답변을 준비하고 있어요…" /></div>}
            {error && <p role="alert">{error}</p>}
          </div>
          <form className="storefront-chat-form" onSubmit={submit}>
            <input aria-label="챗봇에 보낼 메시지" disabled={!loggedIn || history !== 'ready'} placeholder="메시지 입력" value={draft} maxLength={2000}
              onChange={(event) => setDraft(event.target.value)} />
            <button type="submit" disabled={!loggedIn || history !== 'ready' || pending || !draft.trim()}>전송</button>
          </form>
        </div>
      </dialog>
    </>
  )
}
