import { isAxiosError } from 'axios'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useState, type FormEvent } from 'react'
import { loginApi } from '../../api/auth/Auth'
import { useAuthStore } from '../../api/store/authStore'
import './AuthPage.css'

export default function AuthPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const checkoutReturn = typeof state?.checkoutReturn === 'string' &&
    /^\/(?:checkout\/[1-9]\d*\?|order\/sheet\/[1-9]\d*\?|order\/complete\/[A-Za-z0-9_-]{1,100}$)/.test(state.checkoutReturn)
    ? state.checkoutReturn
    : null
  const returnPath = checkoutReturn ?? (state?.returnToOrders === true ? '/order/list' : null)
  const sessionReady = useAuthStore((state) => state.sessionReady)
  const nickname = useAuthStore((state) => state.nickname)
  const accessToken = useAuthStore((state) => state.accessToken)
  const [visible, setVisible] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || !sessionReady) return

    const form = new FormData(event.currentTarget)
    setPending(true)
    setError('')

    try {
      const data = await loginApi({
        email: String(form.get('email') ?? '').trim(),
        passwd: String(form.get('passwd') ?? ''),
      })

      if (data.result !== 'Y' || !data.accessToken) {
        setError(data.msg || '로그인 정보를 확인해 주세요.')
        return
      }

      useAuthStore.getState().setSession(data.accessToken, data.nickName)
      navigate(returnPath ?? '/', { replace: true })
    } catch (error) {
      const body = isAxiosError<{ message?: string; msg?: string }>(error)
        ? error.response?.data
        : undefined
      setError(body?.message || body?.msg || '로그인에 실패했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  if (accessToken && returnPath) return <Navigate to={returnPath} replace />

  return (
    <div className="auth-page">
      <header className="auth-header">
        <a href="/">AI Commerce</a>
      </header>
      <main className="auth-main">
        <section className="auth-panel" aria-labelledby="auth-title">
          {accessToken ? (
            <>
              <h1 id="auth-title">로그인 완료</h1>
              <p role="status">{nickname ? `${nickname}님, 환영합니다.` : '로그인되었습니다.'}</p>
            </>
          ) : (
            <>
              <h1 id="auth-title">로그인</h1>
              <form onSubmit={handleSubmit} aria-busy={pending}>
                <div className="auth-field">
                  <label htmlFor="auth-email">이메일</label>
                  <input id="auth-email" name="email" type="email" autoComplete="username" placeholder="example@email.com" required />
                </div>
                <div className="auth-field">
                  <label htmlFor="auth-password">비밀번호</label>
                  <div className="auth-password">
                    <input id="auth-password" name="passwd" type={visible ? 'text' : 'password'} autoComplete="current-password" placeholder="비밀번호 입력" required />
                    <button type="button" onClick={() => setVisible(!visible)}>
                      {visible ? '숨기기' : '보기'}
                    </button>
                  </div>
                </div>
                {error && <p className="auth-error" role="alert">{error}</p>}
                <button className="auth-submit" type="submit" disabled={pending || !sessionReady}>
                  {pending ? '로그인 중…' : sessionReady ? '로그인' : '로그인 상태 확인 중…'}
                </button>
              </form>
              <div className="auth-footer"><Link to="/auth/join">회원가입</Link></div>
            </>
          )}
        </section>
      </main>
    </div>
  )
}
