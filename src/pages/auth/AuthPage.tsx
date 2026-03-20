import { useState, KeyboardEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../../api/store/authStore'
import { loginApi } from '../../api/auth/Auth'
import '../../css/auth/AuthPage.css'
import  axios  from 'axios'

function AuthPage() {
  const navigate = useNavigate()
  const setAccessToken = useAuthStore((state) => state.setAccessToken)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const login = async () => {
    if (!email || !password) {
      setErrorMsg('이메일과 비밀번호를 입력해주세요.')
      return
    }

    setLoading(true)
    setErrorMsg('')

    try {
      const data = await loginApi({ email, password })

      if (data.result === 'Y' && data.token) {
        setAccessToken(data.token)
        if(data.nickname){
          useAuthStore.getState().setNickname(data.nickname);
        }
        navigate('/')
      } else {
        setErrorMsg(data.message ?? '로그인 중 오류가 발생했습니다.')
      }
    } catch (e) {
      if (axios.isAxiosError(e) && e.response?.data) {
        setErrorMsg(e.response.data.message)  // 서버에서 내려온 message 사용
      } else {
        setErrorMsg('로그인 중 오류가 발생했습니다.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') login()
  }

  return (
    <div className="login-page">

      {/* LEFT PANEL */}
      <div className="left-panel">
        <a href="/" className="brand">RAM<span>.</span></a>
        <div className="left-content">
          <h1 className="left-title">
            RESALE
            <span>AUCTION</span>
            MARKET
          </h1>
          <p className="left-desc">
            희귀 아이템부터 한정판 스니커즈까지.<br />
            경매로 더 합리적인 가격에 거래하세요.
          </p>
          <div className="left-tags">
            <span className="tag">SNEAKERS</span>
            <span className="tag">STREETWEAR</span>
            <span className="tag">LIMITED</span>
            <span className="tag">AUCTION</span>
          </div>
        </div>
        <div className="left-bottom">© 2026 RAM. All rights reserved.</div>
      </div>

      {/* RIGHT PANEL */}
      <div className="right-panel">
        <div className="login-box">

          <div className="login-header">
            <h2>SIGN IN</h2>
            <p>계정에 로그인하여 경매에 참여하세요</p>
          </div>

          {errorMsg && (
            <div className="alert alert-error">{errorMsg}</div>
          )}

          <div className="form-group">
            <label htmlFor="email">이메일</label>
            <input
              type="email"
              id="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">비밀번호</label>
            <input
              type="password"
              id="password"
              placeholder="비밀번호를 입력하세요"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>

          <button
            className="btn-login"
            onClick={login}
            disabled={loading}
          >
            {loading ? '로그인 중...' : '로그인'}
          </button>

          <div className="divider">또는</div>

          <div className="join-link">
            아직 계정이 없으신가요?{' '}
            <Link to="/auth/signup">회원가입</Link>
          </div>

        </div>
      </div>

    </div>
  )
}

export default AuthPage