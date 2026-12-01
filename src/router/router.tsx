import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AuthPage from '../pages/auth/AuthPage'
import JoinPage from '../pages/auth/JoinPage'
import HomePage from '../pages/home/HomePage'
import CategoryPage from '../pages/product/CategoryPage'

export function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/product/category/:category" element={<CategoryPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/auth/join" element={<JoinPage />} />
      </Routes>
    </BrowserRouter>
  )
}
