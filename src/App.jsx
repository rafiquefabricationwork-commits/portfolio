import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import PublicLanding from './components/PublicLanding'
import ProjectsPage from './components/ProjectPortfolio'
import './styles/public-landing.css'

function WebsitePage() {
  const { pathname, hash } = useLocation()
  const initialDocumentLocation = useRef({
    pathname: window.location.pathname,
    hash: window.location.hash,
    isReload: window.performance.getEntriesByType('navigation')[0]?.type === 'reload',
  })

  useEffect(() => {
    const initial = initialDocumentLocation.current
    if (initial?.isReload && pathname === '/' && pathname === initial.pathname && hash === initial.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    if (initial && (pathname !== initial.pathname || hash !== initial.hash)) initialDocumentLocation.current = null

    const sectionId = hash.slice(1) || {
      '/about': 'about',
      '/services': 'capabilities',
      '/leadership': 'leadership',
      '/contact': 'contact',
    }[pathname]
    if (!sectionId) return
    let frame
    let retry
    let cancelled = false
    const scrollWhenReady = () => {
      if (cancelled) return
      const target = document.getElementById(sectionId)
      if (!target || document.body.classList.contains('site-loading')) {
        retry = window.setTimeout(scrollWhenReady, 50)
        return
      }
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height || 0
      const destination = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight)
      window.scrollTo({ top: destination, behavior: reducedMotion ? 'auto' : 'smooth' })
    }
    frame = window.requestAnimationFrame(scrollWhenReady)
    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
      window.clearTimeout(retry)
    }
  }, [pathname, hash])

  return <PublicLanding />
}

function NotFoundPage() {
  return (
    <main className="site-not-found">
      <p className="site-eyebrow">RAFIQUE Fabrication Engineering Works</p>
      <h1>Page not found</h1>
      <p>The page you requested could not be found.</p>
      <Link className="site-button site-button-primary" to="/">Return to home</Link>
    </main>
  )
}

export default function App() {
  useEffect(() => {
    const preventImageSave = (event) => {
      if (event.target instanceof HTMLImageElement) event.preventDefault()
    }
    document.addEventListener('contextmenu', preventImageSave)
    document.addEventListener('dragstart', preventImageSave)
    return () => {
      document.removeEventListener('contextmenu', preventImageSave)
      document.removeEventListener('dragstart', preventImageSave)
    }
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WebsitePage />} />
        <Route path="/about" element={<WebsitePage />} />
        <Route path="/services" element={<WebsitePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/leadership" element={<WebsitePage />} />
        <Route path="/contact" element={<WebsitePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
