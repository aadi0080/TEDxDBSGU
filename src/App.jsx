import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AdminApp from './admin/AdminApp'
import PublicSite from './components/PublicSite'

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="*" element={<PublicSite />} />
      </Routes>
    </BrowserRouter>
  )
}
