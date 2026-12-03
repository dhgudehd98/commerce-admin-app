import { useEffect } from 'react'
import { Router } from './router/router'
import { useAuthStore } from './api/store/authStore'

function App() {
  useEffect(() => {
    const { sessionReady, refreshAccessToken } = useAuthStore.getState()
    if (!sessionReady) void refreshAccessToken().catch(() => undefined)
  }, [])

  return <Router />
}

export default App
