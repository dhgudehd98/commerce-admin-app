import { Router } from './router/router'
import { useEffect, useState, useRef } from 'react'
import { useAuthStore } from './api/store/authStore'

function App() {
    const location = window.location.pathname
    const isPublicCatalog = location === '/' || location.startsWith('/product/category/') || location.startsWith('/product/detail/') || location.startsWith('/order/sheet/') || location.startsWith('/checkout/')
    const [ready , setReady] = useState(isPublicCatalog)
    const refreshAccessToken = useAuthStore((state) => state.refreshAccessToken)
    const called = useRef(false)

    useEffect(() => {
      if (isPublicCatalog || called.current) return
      called.current = true
        
      const publicPaths = ['/', '/search', '/auth', '/auth/join', '/auth/logout', '/auction']
      const isPublic = publicPaths.some(path => location === path)
        || location.startsWith('/search')
        || location.startsWith('/product')
        
      refreshAccessToken()
        .then(() => {
          setReady(true)
        })
        .catch(() => {
          if (isPublic) {
            setReady(true) 
            return
          }
          alert('세션이 만료되었습니다. 다시 로그인해주세요.')
          window.location.href = '/auth'
          setReady(true)
        })
    }, [isPublicCatalog, location, refreshAccessToken])


    if (!ready) return null;
  return <Router />
}

export default App