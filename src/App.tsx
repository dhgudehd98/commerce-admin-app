import { Router } from './router/router'
import { useEffect, useState, useRef } from 'react'
import { useAuthStore } from './api/store/authStore'

function App() {
    const [ready , setReady] = useState(false)
    const refreshAccessToken = useAuthStore((state) => state.refreshAccessToken)
    const location = window.location.pathname
    const called = useRef(false)

    useEffect(() => {
      if (called.current) return  // ← 중복 실행 방지
      called.current = true


      if(location == '/search' ||  location == '/' || location == '/auth' || location == '/auth/join' || location == '/auth/logout'){
        setReady(true)
        return
      }
      refreshAccessToken()
          .then(() => {
            setReady(true)
          })
          .catch(() => {
            alert('세션이 만료되었습니다. 다시 로그인해주세요.')
            window.location.href = '/auth'
            setReady(true)
          })
    }, [])

    if (!ready) return null;
  return <Router />
}

export default App