import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'
import AuthPage from '../pages/auth/AuthPage'
import Header from '../pages/header/HeaderPage'

function Layout() {
  return (
    <div>
      <Header />
      <Outlet />
    </div>
  )
}

export function Router() {
  return (
    <BrowserRouter>
      <Routes>
      </Routes>
    </BrowserRouter>
  )
}