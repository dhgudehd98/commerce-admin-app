// react
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
//token
import { useAuthStore } from '../../api/store/authStore'
// api
import { logoutApi } from '../../api/auth/Auth'
// css
import '../../css/header/Header.css'

function Header() {
  const navigate = useNavigate()
  const nickname = useAuthStore((state) => state.nickname)
  const accessToken = useAuthStore((state) => state.accessToken)

  // 알림 state
  const [notifications, setNotifications] = useState<string[]>([])
  const [isNotiOpen, setIsNotiOpen] = useState(false)
  const [hasUnread, setHasUnread] = useState(false)
  const notiRef = useRef<HTMLDivElement>(null)

  // SSE 연결 - 로그인한 경우에만
  useEffect(() => {
    if (!accessToken) return

    const eventSource = new EventSource(`/notification/subscribe?token=${accessToken}`)

    eventSource.addEventListener('connect', (e) => {
      console.log('SSE 연결 완료:', e.data)
    })

    eventSource.addEventListener('notification', (e) => {
      setNotifications(prev => [e.data, ...prev])
      setHasUnread(true)
    })

    eventSource.onerror = () => {
      eventSource.close()
    }

    return () => eventSource.close()
  }, [accessToken])

  // 외부 클릭 시 알림 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notiRef.current && !notiRef.current.contains(e.target as Node)) {
        setIsNotiOpen(false)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  const logout = async () => {
    try {
      await logoutApi()
      useAuthStore.getState().clear(false)
      navigate('/auth')
    } catch (e) {
      console.error('로그아웃 실패', e)
    }
  }

  // 로그인 안 한 경우 로그인 페이지로 이동
  const handleNotiClick = () => {
    if (!accessToken) { navigate('/auth'); return }
    setIsNotiOpen(!isNotiOpen)
    setHasUnread(false)
  }

  const handleMyPageClick = () => {
    if (!accessToken) { navigate('/auth'); return }
    navigate('/mypage')
  }

  return (
    <header className="header">
      {/* 상단 유틸 바 */}
      <div className="header-util-bar">
        <div className="header-util-right">

          {/* 로그인 / 로그아웃 + 닉네임 */}
          {accessToken ? (
            <>
              <span className="header-util-nickname">{nickname}님</span>
              <button className="header-util-btn" onClick={logout}>로그아웃</button>
            </>
          ) : (
            <button className="header-util-btn" onClick={() => navigate('/auth')}>로그인</button>
          )}

          {/* 마이페이지 - 항상 표시, 비로그인 시 로그인 페이지로 */}
          <button className="header-util-btn" onClick={handleMyPageClick}>
            마이페이지
          </button>

          {/* 알림 - 항상 표시, 비로그인 시 로그인 페이지로 */}
          <div className="header-noti-wrapper" ref={notiRef}>
            <button className="header-util-btn" onClick={handleNotiClick}>
              알림
              {hasUnread && <span className="header-noti-badge" />}
            </button>
            {isNotiOpen && (
              <div className="header-noti-dropdown">
                <div className="header-noti-title">알림</div>
                {notifications.length === 0 ? (
                  <div className="header-noti-empty">새로운 알림이 없어요</div>
                ) : (
                  notifications.map((msg, i) => (
                    <div key={i} className="header-noti-item">{msg}</div>
                  ))
                )}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* 메인 네비 바 */}
      <div className="header-main-bar">
        <a href="/" className="header-logo">MARKET<span>.</span></a>
        <div className="header-icons">
          <button className="header-icon-btn" onClick={() => navigate('/search')}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none"
              viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header