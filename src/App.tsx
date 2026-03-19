import { Router } from './router/router'
import { useEffect, useState } from 'react'
import { useAuthStore } from './api/store/authStore'

function App() {
    const [ready , setReady] = useState(false)
    const refreshAccessToken = useAuthStore((state) => state.refreshAccessToken)

    useEffect(() => {
        refreshAccessToken()
            .then(() => setReady(true))
            .catch(() => setReady(true))
    }, [])

    if (!ready) return null;
  return <Router />
}

export default App