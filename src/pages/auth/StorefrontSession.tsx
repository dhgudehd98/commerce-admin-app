import { useState } from 'react'
import { Link } from 'react-router-dom'
import { logoutApi } from '../../api/auth/Auth'
import { useAuthStore } from '../../api/store/authStore'

export default function StorefrontSession() {
  const { accessToken, nickname, sessionReady } = useAuthStore()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function logout() {
    if (pending) return
    setPending(true)
    setError('')
    try {
      const result = await logoutApi()
      if (result.result !== 'Y') throw new Error('로그아웃 실패')
      useAuthStore.getState().clear()
    } catch {
      setError('로그아웃하지 못했어요. 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  if (!sessionReady) return null
  if (!accessToken) return <Link className="storefront-login" to="/auth">로그인</Link>

  return (
    <div className="storefront-session">
      <span className="storefront-nickname">{nickname || '회원'}님</span>
      <button className="storefront-login" type="button" disabled={pending} onClick={logout}>
        {pending ? '로그아웃 중…' : '로그아웃'}
      </button>
      {error && <span className="storefront-session-error" role="alert">{error}</span>}
    </div>
  )
}
