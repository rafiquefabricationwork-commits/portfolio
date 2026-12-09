import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Expand, Image as ImageIcon, Menu, X } from 'lucide-react'
import { projects } from '../data/projects'
import { landingLogo } from '../data/landing'
import ImageWatermark from './ImageWatermark'
import './projects.css'

export function ProjectCard({ project, index = 0, onOpen, compact = false }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(!project.coverImage?.src)
  const imageRef = useRef(null)
  const cover = project.coverImage
  const photoCount = project.images.length
  const setVisible = (event) => {
    setLoaded(true)
    if (event.type === 'error') setFailed(true)
  }
  useEffect(() => {
    setLoaded(false)
    setFailed(!cover?.src)
    const image = imageRef.current
    if (!image?.complete) return
    setLoaded(true)
    setFailed(image.naturalWidth === 0)
  }, [cover?.src])

  return (
    <button className={`portfolio-card${compact ? ' portfolio-card-compact' : ''}`} type="button" onClick={() => onOpen(project)} aria-label={`Open ${project.title}, ${photoCount} ${photoCount === 1 ? 'photo' : 'photos'}`} data-reveal="up" style={{ '--card-reveal-delay': `${Math.min(index, 6) * 60}ms` }}>
      <span className={`portfolio-card-image${loaded ? ' is-loaded' : ''}${failed ? ' is-failed' : ''}`}>
        {!failed && <img ref={imageRef} src={cover.src} alt={cover.alt} width={cover.width || 1600} height={cover.height || 1200} loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : undefined} decoding="async" style={{ objectPosition: project.coverPosition || 'center' }} onLoad={setVisible} onError={setVisible} />}
        {!failed && <ImageWatermark />}
        {failed && <span className="portfolio-image-fallback"><ImageIcon size={24} aria-hidden="true" /><span>Project photograph unavailable</span></span>}
        {!loaded && !failed && <span className="portfolio-image-skeleton" aria-hidden="true" />}
        <span className="portfolio-card-scrim" aria-hidden="true" />
        <span className="portfolio-card-photo-count">{photoCount} {photoCount === 1 ? 'photo' : 'photos'}</span>
      </span>
      <span className="portfolio-card-copy">
        <span className="portfolio-card-category">{project.category}</span>
        <span className="portfolio-card-title">{project.title}</span>
        <span className="portfolio-card-meta"><span className="portfolio-card-index">{String(project.order || index + 1).padStart(2, '0')}</span><span className="portfolio-card-link">View project <ArrowRight size={15} aria-hidden="true" /></span></span>
      </span>
    </button>
  )
}

function getImageOrientation(width, height) {
  if (!width || !height) return 'unknown'
  if (width > height) return 'landscape'
  if (height > width) return 'portrait'
  return 'square'
}

function ProjectImage({ image, imageIndex, imageCount, onPrevious, onNext, onExpand, onSwipeStart, onSwipeEnd, onOrientationChange, lightbox = false }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(!image?.src)
  const [orientation, setOrientation] = useState('unknown')
  const imageRef = useRef(null)
  const handleLoad = (event) => {
    const nextOrientation = getImageOrientation(event.currentTarget.naturalWidth, event.currentTarget.naturalHeight)
    setOrientation(nextOrientation)
    setLoaded(true)
    onOrientationChange?.(nextOrientation)
  }
  useEffect(() => {
    const element = imageRef.current
    if (!element?.complete) return
    if (element.naturalWidth > 0) handleLoad({ currentTarget: element })
    else { setLoaded(true); setFailed(true) }
  }, [image?.src])
  return <div className={`portfolio-gallery-stage${lightbox ? ' is-lightbox-stage' : ''}${loaded ? ' is-loaded' : ''}`} data-orientation={orientation} onTouchStart={onSwipeStart} onTouchEnd={onSwipeEnd}>
    {image?.src && <img className="portfolio-gallery-backdrop-image" src={image.src} alt="" aria-hidden="true" />}
    {!failed && <img ref={imageRef} className="portfolio-gallery-image" src={image.src} alt={image.alt} width={image.width || 1600} height={image.height || 1200} decoding="async" onLoad={handleLoad} onError={() => { setFailed(true); setLoaded(true); setOrientation('unknown'); onOrientationChange?.('unknown') }} onClick={onExpand} />}
    {!failed && <ImageWatermark />}
    {!loaded && !failed && <span className="portfolio-gallery-skeleton" aria-hidden="true" />}
    {failed && <span className="portfolio-gallery-fallback"><ImageIcon size={30} aria-hidden="true" /><span>Project photograph unavailable</span></span>}
    <button className="portfolio-gallery-expand" type="button" onClick={onExpand} aria-label={lightbox ? 'Close fullscreen viewer' : 'View photograph fullscreen'}>{lightbox ? <X size={21} /> : <Expand size={19} />}</button>
    {imageCount > 1 && <>
      <button className="portfolio-gallery-arrow portfolio-gallery-prev" type="button" onClick={onPrevious} aria-label="Previous photograph"><ChevronLeft size={24} /></button>
      <button className="portfolio-gallery-arrow portfolio-gallery-next" type="button" onClick={onNext} aria-label="Next photograph"><ChevronRight size={24} /></button>
    </>}
    <span className="portfolio-image-count">{imageIndex + 1} / {imageCount}</span>
    {image.caption && <span className="portfolio-gallery-caption">{image.caption}</span>}
  </div>
}

export function ProjectDetailModal({ project, projectList = projects, onClose, onProjectChange }) {
  const [imageIndex, setImageIndex] = useState(0)
  const [loadedOrientation, setLoadedOrientation] = useState({ src: '', value: 'unknown' })
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const lightboxRef = useRef(null)
  const previousFocus = useRef(null)
  const thumbnailRefs = useRef([])
  const touchStart = useRef(null)
  const headerTouchStart = useRef(null)
  const image = project?.images?.[imageIndex]
  const imageOrientation = image && loadedOrientation.src === image.src ? loadedOrientation.value : 'unknown'
  const currentIndex = projectList.findIndex((item) => item.id === project?.id)
  const previousProject = projectList[(currentIndex - 1 + projectList.length) % projectList.length]
  const nextProject = projectList[(currentIndex + 1) % projectList.length]

  useEffect(() => {
    if (!project) return undefined
    previousFocus.current = document.activeElement
    const scrollY = window.scrollY
    const oldBodyStyle = document.body.getAttribute('style')
    const oldRootStyle = document.documentElement.getAttribute('style')
    const bodyStyle = document.body.style
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
    bodyStyle.position = 'fixed'
    bodyStyle.top = `-${scrollY}px`
    bodyStyle.left = '0'
    bodyStyle.right = '0'
    bodyStyle.width = '100%'
    bodyStyle.overflow = 'hidden'
    if (scrollbarWidth) document.documentElement.style.paddingRight = `${scrollbarWidth}px`
    const appRoot = document.getElementById('root')
    const priorInert = appRoot?.inert || false
    if (appRoot) appRoot.inert = true
    closeRef.current?.focus()

    const onKeyDown = (event) => {
      if (lightboxOpen) {
        if (event.key === 'Escape') { event.stopPropagation(); setLightboxOpen(false) }
        if (event.key === 'ArrowLeft') { event.preventDefault(); setImageIndex((current) => (current - 1 + project.images.length) % project.images.length) }
        if (event.key === 'ArrowRight') { event.preventDefault(); setImageIndex((current) => (current + 1) % project.images.length) }
        if (event.key === 'Tab') {
          const focusable = [...lightboxRef.current.querySelectorAll('button:not([disabled])')]
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
        }
        return
      }
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') setImageIndex((current) => (current - 1 + project.images.length) % project.images.length)
      if (event.key === 'ArrowRight') setImageIndex((current) => (current + 1) % project.images.length)
      if (event.key === 'Tab') {
        const focusable = [...dialogRef.current.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) { event.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      if (oldBodyStyle === null) document.body.removeAttribute('style')
      else document.body.setAttribute('style', oldBodyStyle)
      if (oldRootStyle === null) document.documentElement.removeAttribute('style')
      else document.documentElement.setAttribute('style', oldRootStyle)
      if (appRoot) appRoot.inert = priorInert
      window.scrollTo(0, scrollY)
      previousFocus.current?.focus?.()
    }
  }, [project, onClose, lightboxOpen])

  useEffect(() => { if (lightboxOpen) lightboxRef.current?.querySelector('button')?.focus() }, [lightboxOpen])
  useEffect(() => {
    if (!dialogRef.current) return undefined
    const wasInert = dialogRef.current.inert
    dialogRef.current.inert = lightboxOpen
    return () => { if (dialogRef.current) dialogRef.current.inert = wasInert }
  }, [lightboxOpen])

  useEffect(() => { setImageIndex(0); setLightboxOpen(false) }, [project?.id])
  useEffect(() => {
    if (!project || !image) return
    thumbnailRefs.current[imageIndex]?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
    const next = project.images[(imageIndex + 1) % project.images.length]
    const previous = project.images[(imageIndex - 1 + project.images.length) % project.images.length]
    ;[next, previous].forEach(({ src }) => { const preload = new Image(); preload.src = src })
  }, [project, image, imageIndex])
  useEffect(() => {
    if (!project) return
    const originalTitle = document.title
    document.title = `${project.title} | RAFIQUE Fabrication Engineering Works`
    return () => { document.title = originalTitle }
  }, [project])

  if (!project || !image) return null
  const moveImage = (step) => setImageIndex((current) => (current + step + project.images.length) % project.images.length)
  const previous = () => moveImage(-1)
  const next = () => moveImage(1)
  const startSwipe = (event) => { touchStart.current = event.changedTouches[0].clientX }
  const endSwipe = (event) => {
    if (touchStart.current === null) return
    const delta = event.changedTouches[0].clientX - touchStart.current
    if (Math.abs(delta) > 45) moveImage(delta < 0 ? 1 : -1)
    touchStart.current = null
  }
  const chooseProject = (item) => onProjectChange?.(item)

  return createPortal(<div className="public-site portfolio-modal-portal"><div className="portfolio-modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="portfolio-modal" role="dialog" aria-modal="true" aria-labelledby="portfolio-modal-title" aria-describedby="portfolio-project-description" ref={dialogRef}>
      <header className="portfolio-modal-header" onTouchStart={(event) => { headerTouchStart.current = event.touches[0].clientY }} onTouchEnd={(event) => {
        if (headerTouchStart.current !== null && event.changedTouches[0].clientY - headerTouchStart.current > 80) onClose()
        headerTouchStart.current = null
      }}>
        <div className="portfolio-modal-heading"><p className="portfolio-kicker">Project case study <span>{String(Math.max(currentIndex + 1, 1)).padStart(2, '0')} / {String(projectList.length).padStart(2, '0')}</span></p><h2 id="portfolio-modal-title">{project.title}</h2><p className="portfolio-modal-category">{project.category}</p></div>
        <button ref={closeRef} className="portfolio-icon-button" type="button" onClick={onClose} aria-label="Close project details"><X size={21} /></button>
      </header>
      <div className="portfolio-modal-layout" data-orientation={imageOrientation}>
        <div className="portfolio-gallery">
          <ProjectImage key={image.src} image={image} imageIndex={imageIndex} imageCount={project.images.length} onPrevious={previous} onNext={next} onExpand={() => setLightboxOpen(true)} onSwipeStart={startSwipe} onSwipeEnd={endSwipe} onOrientationChange={(value) => setLoadedOrientation({ src: image.src, value })} />
          {project.images.length > 1 && <div className="portfolio-thumbnails" aria-label="Choose a project photograph">
            {project.images.map((photo, index) => <button ref={(element) => { thumbnailRefs.current[index] = element }} className={index === imageIndex ? 'is-active' : ''} type="button" key={photo.src} onClick={() => setImageIndex(index)} aria-label={`Show photograph ${index + 1}: ${photo.alt}`} aria-current={index === imageIndex ? 'true' : undefined}>
              <span className="portfolio-thumbnail-image">
                <img src={photo.src} alt="" width="94" height="62" loading="eager" decoding="async" />
                <ImageWatermark compact />
              </span>
            </button>)}
          </div>}
        </div>
        <aside className="portfolio-project-overview">
          <p className="portfolio-kicker">Overview</p>
          <div id="portfolio-project-description" className="portfolio-description">{project.description.split('\n\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
          {project.scope?.length > 0 && <div className="portfolio-scope"><h3>Scope highlights</h3><ul>{project.scope.map((item) => <li key={item}>{item}</li>)}</ul></div>}
          <dl className="portfolio-project-facts">
            {project.category && <div><dt>Category</dt><dd>{project.category}</dd></div>}
            <div><dt>Photos</dt><dd>{project.images.length}</dd></div>
          </dl>
          <a className="portfolio-discuss-link" href="/#contact">Discuss a similar project <ArrowUpRight size={15} aria-hidden="true" /></a>
          {projectList.length > 1 && <nav className="portfolio-modal-project-nav" aria-label="Navigate projects">
            <button type="button" onClick={() => chooseProject(previousProject)}><ArrowLeft size={15} />{previousProject.coverImage?.src && <span className="portfolio-nav-preview"><img src={previousProject.coverImage.src} alt="" width="42" height="30" /><ImageWatermark compact /></span>}<span><small>Previous project</small>{previousProject.title}</span></button>
            <button type="button" onClick={() => chooseProject(nextProject)}><span><small>Next project</small>{nextProject.title}</span>{nextProject.coverImage?.src && <span className="portfolio-nav-preview"><img src={nextProject.coverImage.src} alt="" width="42" height="30" /><ImageWatermark compact /></span>}<ArrowRight size={15} /></button>
          </nav>}
        </aside>
      </div>
      {lightboxOpen && createPortal(<div className="public-site portfolio-modal-portal"><div className="portfolio-lightbox" role="dialog" aria-modal="true" aria-label={`Fullscreen photo viewer: ${project.title}`} ref={lightboxRef} onClick={(event) => { if (event.target === event.currentTarget) setLightboxOpen(false) }}>
        <ProjectImage key={image.src} image={image} imageIndex={imageIndex} imageCount={project.images.length} onPrevious={previous} onNext={next} onExpand={() => setLightboxOpen(false)} onSwipeStart={startSwipe} onSwipeEnd={endSwipe} lightbox />
      </div></div>, document.body)}
    </section>
  </div></div>, document.body)
}

export function FeaturedProjects() {
  const [selectedProject, setSelectedProject] = useState(null)
  const close = useCallback(() => setSelectedProject(null), [])
  const cycleProject = useCallback((project) => setSelectedProject(project), [])
  const featuredProjects = projects.filter((project) => project.featured).slice(0, 3)
  return <>
    <div className={`portfolio-featured-grid${featuredProjects.length === 1 ? ' is-single' : ''}`}>{featuredProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} onOpen={setSelectedProject} compact />)}</div>
    <ProjectDetailModal project={selectedProject} projectList={featuredProjects} onClose={close} onProjectChange={cycleProject} />
  </>
}

export default function ProjectsPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCategory = searchParams.get('category') || 'All'
  const categories = useMemo(() => [...new Set(projects.map((project) => project.category).filter(Boolean))], [])
  const showFilters = projects.length >= 4 && categories.length > 1
  const filteredProjects = useMemo(() => projects.filter((project) => selectedCategory === 'All' || project.category === selectedCategory).sort((a, b) => (a.order || 0) - (b.order || 0)), [selectedCategory])
  const selectedProject = projects.find((project) => project.slug === searchParams.get('project')) || null
  const updateProjectQuery = (project, { replace = false, modalEntry = false } = {}) => {
    const params = new URLSearchParams(searchParams)
    if (project) params.set('project', project.slug)
    else params.delete('project')
    navigate({ pathname: '/projects', search: params.toString() ? `?${params}` : '' }, { replace, state: project && modalEntry ? { projectModal: true } : undefined })
  }
  const open = (project) => updateProjectQuery(project, { modalEntry: true })
  const close = useCallback(() => {
    if (location.state?.projectModal) navigate(-1)
    else {
      const params = new URLSearchParams(searchParams)
      params.delete('project')
      setSearchParams(params, { replace: true })
    }
  }, [location.state, navigate, searchParams, setSearchParams])
  const cycleProject = useCallback((project) => updateProjectQuery(project, { replace: true, modalEntry: Boolean(location.state?.projectModal) }), [searchParams, navigate, location.state])

  useEffect(() => {
    const root = document.querySelector('.portfolio-site')
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return undefined
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-revealed')
      observer.unobserve(entry.target)
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.08 })
    const observeTargets = (node) => {
      if (node.nodeType !== Node.ELEMENT_NODE) return
      if (node.matches('[data-reveal]')) observer.observe(node)
      node.querySelectorAll('[data-reveal]').forEach((target) => observer.observe(target))
    }
    root.classList.add('has-motion')
    root.querySelectorAll('[data-reveal]').forEach((target) => observer.observe(target))
    const mutations = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach(observeTargets)))
    mutations.observe(root, { childList: true, subtree: true })
    return () => { mutations.disconnect(); observer.disconnect(); root.classList.remove('has-motion') }
  }, [])
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }) }, [])
  useEffect(() => {
    if (!menuOpen) return undefined
    const closeOnEscape = (event) => { if (event.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  const clearCategory = () => {
    const params = new URLSearchParams(searchParams)
    params.delete('category')
    setSearchParams(params, { replace: true })
  }
  const setCategory = (category) => {
    const params = new URLSearchParams(searchParams)
    if (category === 'All') params.delete('category')
    else params.set('category', category)
    setSearchParams(params, { replace: true })
  }

  return <div className="public-site portfolio-site">
    <header className="site-header portfolio-site-header">
      <div className="site-header-inner"><a className="site-brand" href="/" aria-label="RAFIQUE Fabrication home"><img src={landingLogo} alt="RAFIQUE Fabrication Engineering Works" /></a>
        <button className="site-menu-toggle portfolio-menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="portfolio-page-navigation" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}</button>
        <nav className={`portfolio-page-nav${menuOpen ? ' is-open' : ''}`} id="portfolio-page-navigation" aria-label="Main navigation"><a href="/#about" onClick={() => setMenuOpen(false)}>About us</a><a href="/#capabilities" onClick={() => setMenuOpen(false)}>Services</a><a href="/projects" aria-current="page" onClick={() => setMenuOpen(false)}>Projects</a><a href="/#leadership" onClick={() => setMenuOpen(false)}>Leadership</a><a href="/#contact" onClick={() => setMenuOpen(false)}>Contact</a><a className="site-button site-button-primary" href="/#contact" onClick={() => setMenuOpen(false)}>Discuss your project <ArrowUpRight size={15} /></a></nav>
      </div>
    </header>
    <main id="main-content">
      <section className="portfolio-hero">
        <div className="site-container portfolio-hero-inner">
          <nav className="portfolio-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span aria-current="page">Projects</span></nav>
          <p className="portfolio-eyebrow" data-reveal="up">Portfolio</p><h1 data-reveal="up" style={{ '--card-reveal-delay': '80ms' }}>Our Projects</h1>
          <p data-reveal="up" style={{ '--card-reveal-delay': '160ms' }}>Explore our engineering and fabrication work, showcasing practical solutions, technical expertise, and our commitment to quality across diverse project requirements.</p>
          <span className="portfolio-project-count">{projects.length} {projects.length === 1 ? 'Project' : 'Projects'}</span>
        </div>
      </section>
      <section className="portfolio-listing site-container" aria-label="Project portfolio">
        <div className="portfolio-listing-heading"><span>Selected work</span><span>{filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}</span></div>
        {showFilters && <div className="portfolio-filters" role="group" aria-label="Filter projects by category">{['All', ...categories].map((category) => <button type="button" key={category} aria-pressed={selectedCategory === category} onClick={() => setCategory(category)}>{category}</button>)}</div>}
        {filteredProjects.length > 0 ? <div className={`portfolio-grid${filteredProjects.length === 1 ? ' is-single' : ''}${filteredProjects.length === 2 ? ' is-sparse' : ''}`} key={selectedCategory}>{filteredProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} onOpen={open} />)}</div> : <div className="portfolio-empty"><p>No projects in this category yet.</p><button type="button" onClick={clearCategory}>Clear filter</button></div>}
      </section>
      <section className="portfolio-contact-band"><div className="site-container"><p>Have a project in mind?</p><a href="/#contact">Talk with our team <ArrowUpRight size={16} /></a></div></section>
    </main>
    <footer className="portfolio-footer"><div className="site-container"><a href="/">RAFIQUE <span>Fabrication Engineering Works</span></a><span>Engineering and fabrication services shaped around industrial project requirements.</span><a href="/">Return to home <ArrowUpRight size={14} /></a></div></footer>
    <ProjectDetailModal project={selectedProject} projectList={filteredProjects.length ? filteredProjects : projects} onClose={close} onProjectChange={cycleProject} />
  </div>
}
