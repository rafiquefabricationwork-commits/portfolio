import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Anvil,
  Blocks,
  Check,
  Copy,
  Factory,
  Forklift,
  Menu,
  Settings2,
  Wrench,
  X,
} from 'lucide-react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { FeaturedProjects } from './ProjectPortfolio'
import ImageWatermark from './ImageWatermark'
import { heroSlides } from '../data/heroSlides'
import {
  landingLogo,
  leadership,
  navigation,
  projectReferences,
  services,
} from '../data/landing'

const serviceIcons = [Factory, Settings2, Blocks, Anvil, Wrench, Forklift]
const companyEmails = ['Rafiquefabrication@gmail.com', 'rafiquefabricationpvlt@gmail.com']

function gmailComposeUrl(subject, body = '') {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(companyEmails.join(','))}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

function PageLoader({ onComplete }) {
  const [leaving, setLeaving] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let progressTimer
    let readyTimer
    let exitTimer
    let cancelled = false
    const startedAt = performance.now()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let targetProgress = 0
    let currentProgress = 0
    let ready = false
    let completedTasks = 0

    const waitForImage = (source) => new Promise((resolve) => {
      const image = new Image()
      const finish = () => resolve()
      image.onload = finish
      image.onerror = finish
      image.src = source
      if (image.complete) finish()
    })

    const tasks = [
      waitForImage(landingLogo),
      waitForImage(heroSlides[0].image),
      Promise.resolve(document.fonts?.ready).catch(() => undefined),
    ]
    tasks.forEach((task) => task.then(() => {
      if (ready) return
      completedTasks += 1
      targetProgress = Math.min(96, Math.round((completedTasks / tasks.length) * 96))
    }))

    Promise.race([
      Promise.all(tasks),
      new Promise((resolve) => { readyTimer = window.setTimeout(resolve, 2400) }),
    ]).then(() => {
      ready = true
      targetProgress = 100
    })

    progressTimer = window.setInterval(() => {
      if (currentProgress < targetProgress) {
        currentProgress = Math.min(targetProgress, currentProgress + (reducedMotion ? 100 : 4))
        setProgress(currentProgress)
      }

      const minimumTime = reducedMotion ? 100 : 400
      if (!ready || currentProgress < 100 || performance.now() - startedAt < minimumTime) return

      window.clearInterval(progressTimer)
      setLeaving(true)
      exitTimer = window.setTimeout(() => {
        if (!cancelled) onComplete()
      }, reducedMotion ? 0 : 250)
    }, 16)

    return () => {
      cancelled = true
      window.clearInterval(progressTimer)
      window.clearTimeout(readyTimer)
      window.clearTimeout(exitTimer)
    }
  }, [onComplete])

  return (
    <div className={`site-preloader${leaving ? ' is-leaving' : ''}`} role="status" aria-label="Loading RAFIQUE Fabrication Engineering Works">
      <div className="site-preloader-content">
        <img src={landingLogo} alt="" width="260" height="89" />
        <p>Engineering · Fabrication · Mechanical Works</p>
        <div className="site-loader-track" role="progressbar" aria-label="Page loading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}>
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="site-loader-status"><span>Preparing your experience</span><span>{progress}%</span></div>
      </div>
    </div>
  )
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const sections = navigation
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean)

    const observer = new IntersectionObserver((entries) => {
      const current = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]

      if (current) setActiveSection(current.target.id)
    }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 })

    sections.forEach((section) => observer.observe(section))

    const updateHeader = () => setScrolled(window.scrollY > 18)
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', updateHeader)
    }
  }, [])

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="site-header-inner">
        <a className="site-brand" href="#home" aria-label="RAFIQUE Fabrication home" onClick={closeMenu}>
          <img src={landingLogo} alt="RAFIQUE Fabrication Engineering Works" width="260" height="89" />
        </a>

        <button
          className="site-menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>

        <nav className={`site-nav${menuOpen ? ' is-open' : ''}`} id="primary-navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={activeSection === item.id ? 'location' : undefined}
              onClick={closeMenu}
            >
              {item.label}
            </a>
          ))}
          <a className="site-button site-button-primary site-nav-cta" href="#contact" onClick={closeMenu}>
            Discuss your project <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  )
}

function Hero() {
  const [activeSlide, setActiveSlide] = useState(0)
  const [outgoingSlide, setOutgoingSlide] = useState(null)
  const [isPaused, setIsPaused] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const transitionTimer = useRef(null)
  const slide = heroSlides[activeSlide]

  const selectSlide = useCallback((index) => {
    if (index === activeSlide) return
    setOutgoingSlide(activeSlide)
    setActiveSlide(index)
    window.clearTimeout(transitionTimer.current)
    transitionTimer.current = window.setTimeout(() => setOutgoingSlide(null), 1000)
  }, [activeSlide])

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotionPreference = () => setPrefersReducedMotion(motionPreference.matches)
    updateMotionPreference()
    motionPreference.addEventListener?.('change', updateMotionPreference)
    return () => motionPreference.removeEventListener?.('change', updateMotionPreference)
  }, [])

  useEffect(() => () => window.clearTimeout(transitionTimer.current), [])

  useEffect(() => {
    const nextImage = new Image()
    nextImage.src = heroSlides[(activeSlide + 1) % heroSlides.length].image
  }, [activeSlide])

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return undefined
    const timer = window.setInterval(() => {
      selectSlide((activeSlide + 1) % heroSlides.length)
    }, 5600)
    return () => window.clearInterval(timer)
  }, [activeSlide, isPaused, prefersReducedMotion, selectSlide])

  return (
    <section className="site-hero" id="home" aria-labelledby="hero-title">
      <div className="site-container site-hero-inner">
        <div className="site-hero-copy">
          <p className="site-eyebrow" data-reveal="up"><span /> Engineering · Fabrication · Plant services</p>
          <h1 id="hero-title" data-reveal="up" data-reveal-delay="1">
            Engineering excellence.<br /><em>Built on precision.</em>
          </h1>
          <p className="site-hero-intro" data-reveal="up" data-reveal-delay="2">
            Engineering, fabrication and installation services for industrial requirements, built on experience and a commitment to quality since 2008.
          </p>
          <div className="site-hero-actions" data-reveal="up" data-reveal-delay="3">
            <a className="site-button site-button-primary" href="#capabilities">
              Explore our capabilities <ArrowDownRight size={16} aria-hidden="true" />
            </a>
            <a className="site-text-link" href="#contact">
              Discuss your project <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          <p className="site-hero-location" data-reveal="fade" data-reveal-delay="4">
            Lahore <span /> Rahim Yar Khan <span /> Pakistan
          </p>
        </div>

        <figure
          className="site-hero-visual"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          aria-label="Industrial project photographs"
        >
          {outgoingSlide !== null && (
            <img
              className="site-hero-slide-image is-outgoing"
              src={heroSlides[outgoingSlide].image}
              alt=""
              aria-hidden="true"
              style={{ objectPosition: heroSlides[outgoingSlide].objectPosition }}
              width="1600"
              height="900"
              decoding="async"
            />
          )}
          <img
            key={slide.id}
            className="site-hero-slide-image is-active"
            src={slide.image}
            alt={slide.alt}
            style={{ objectPosition: slide.objectPosition }}
            width="1600"
            height="900"
            fetchPriority={activeSlide === 0 ? 'high' : 'auto'}
            decoding="async"
          />
          <ImageWatermark />
          <div className="site-hero-visual-panel">
            <div className="site-hero-slide-copy" aria-live="polite" aria-atomic="true">
              {outgoingSlide !== null && (
                <div className="site-hero-slide-text is-exiting" aria-hidden="true">
                  <span className="site-aside-label">{heroSlides[outgoingSlide].eyebrow}</span>
                  <p>{heroSlides[outgoingSlide].heading}</p>
                </div>
              )}
              <div key={slide.id} className="site-hero-slide-text is-entering">
                <span className="site-aside-label">{slide.eyebrow}</span>
                <p>{slide.heading}</p>
              </div>
            </div>
            <span className="site-hero-visual-year"><b>2008</b><small>Established</small></span>
          </div>
          <div className="site-hero-slide-indicators" role="group" aria-label="Choose hero image">
            {heroSlides.map((item, index) => (
              <button
                key={item.id}
                className={index === activeSlide ? 'is-active' : ''}
                type="button"
                aria-label={`Show slide ${index + 1}: ${item.eyebrow.toLowerCase()}`}
                aria-current={index === activeSlide ? 'true' : undefined}
                onClick={() => selectSlide(index)}
              />
            ))}
          </div>
        </figure>
      </div>
    </section>
  )
}

function SectionHeading({ number, eyebrow, title, description, id }) {
  return (
    <div className="site-section-heading" data-reveal="up">
      <p className="site-section-number">{number} <span>/</span> {eyebrow}</p>
      <h2 id={id}>{title}</h2>
      {description && <p className="site-section-description">{description}</p>}
    </div>
  )
}

function About() {
  return (
    <section className="site-section site-about" id="about" aria-labelledby="about-title">
      <div className="site-container">
        <div className="site-about-grid">
          <SectionHeading
            number="01"
            eyebrow="About RAFIQUE"
            title={<>Built on experience.<br />Driven by engineering.</>}
            description="RAFIQUE Fabrication Engineering Works (PVT.) Ltd. is a Pakistan-based engineering and fabrication company established in 2008."
            id="about-title"
          />
          <div className="site-about-detail" data-reveal="fade">
            <p>
              The company profile describes work across mechanical fabrication, equipment installation, steel structures and plant services. RAFIQUE emphasizes quality and a professional approach to project execution, with each engagement shaped around its scope and requirements.
            </p>
            <a className="site-inline-link" href="#leadership">Meet the leadership <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>

        <div className="site-company-facts" data-reveal="up">
          <div className="site-company-year"><strong>2008</strong><span>Established</span></div>
          <p>Experience across engineering and fabrication</p>
          <p>Based in Pakistan, serving industrial requirements</p>
          <p>Cost estimation and project planning expertise</p>
        </div>
      </div>
    </section>
  )
}

function Capabilities() {
  return (
    <section className="site-section site-capabilities" id="capabilities" aria-labelledby="services-title">
      <div className="site-container">
        <div className="site-capabilities-heading">
          <SectionHeading
            number="02"
            eyebrow="Services"
            title={<>The capability to<br />get the work done.</>}
            description="Services drawn from the company profile. Project scope is confirmed against each requirement."
            id="services-title"
          />
          <span className="site-heading-side-note">Engineering<br />for industry</span>
        </div>
        <div className="site-service-grid">
          {services.map((service, index) => {
            const Icon = serviceIcons[index] || Factory
            return (
              <article className="site-service" key={service.title} data-reveal="up" data-reveal-delay={index % 3}>
                <div className="site-service-top"><Icon size={24} strokeWidth={1.5} aria-hidden="true" /><span>0{index + 1}</span></div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <a href="#contact" aria-label={`Discuss ${service.title}`}>
                  Discuss this service <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function ProjectReferences() {
  return (
    <section className="site-section site-projects" id="projects" aria-labelledby="projects-title">
      <div className="site-container">
        <div className="site-projects-head">
          <SectionHeading
            number="03"
            eyebrow="Project references"
            title={<>A record of work<br />across industries.</>}
            description="Historic assignments from the company profile, spanning tank work, insulation, compressed-air piping and plant installation."
            id="projects-title"
          />
          <p className="site-projects-note">Documented references <span>·</span> Pakistan</p>
        </div>
        <div className="site-featured-projects">
          <div className="site-featured-projects-head"><h3>Selected projects</h3><a className="site-inline-link" href="/projects">View all projects <ArrowUpRight size={16} aria-hidden="true" /></a></div>
          <FeaturedProjects />
        </div>
        <div className="site-project-grid">
          {projectReferences.map((project, index) => (
            <article className="site-project" key={`${project.year}-${project.title}`} data-reveal="up" data-reveal-delay={index % 2}>
              <div className="site-project-top"><span>0{index + 1}</span><span>{project.year} <i>·</i> {project.location}</span></div>
              <p className="site-project-category">{project.category}</p>
              <p className="site-project-client">{project.client}</p>
              <h3>{project.title}</h3>
              <p className="site-project-scope">{project.scope}</p>
              <ul className="site-project-details" aria-label="Recorded project scope">
                {project.scopeItems.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function WorkApproach() {
  const steps = [
    ['01', 'Understand the scope', 'Requirements, drawings and project needs guide the work.'],
    ['02', 'Estimate and plan', 'Cost estimation and project planning are led by Hamza Rafique.'],
    ['03', 'Fabricate and execute', 'The agreed service scope is carried out for the project.'],
  ]

  return (
    <section className="site-section site-approach" id="approach" aria-labelledby="approach-title">
      <div className="site-container">
        <div className="site-approach-head">
          <SectionHeading
            number="04"
            eyebrow="Working approach"
            title={<>Start with a clear<br />understanding of the work.</>}
            description="A considered project conversation helps establish requirements, scope and planning needs."
            id="approach-title"
          />
        </div>
        <ol className="site-process-list">
          {steps.map(([number, title, description]) => (
            <li className="site-process-step" key={number} data-reveal="up" data-reveal-delay={Number(number)}>
              <span className="site-process-number">{number}</span>
              <div><h3>{title}</h3><p>{description}</p></div>
              <ArrowUpRight size={18} aria-hidden="true" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Leadership() {
  const ceo = leadership.find((person) => person.role.toLowerCase().includes('chief executive'))
  const team = leadership.filter((person) => person !== ceo)

  const renderLeader = (person, index, className = '') => (
    <article className={`site-leader-card${className ? ` ${className}` : ''}`} key={person.name} data-reveal="up" data-reveal-delay={index}>
      <div className="site-leader-photo">
        <img src={person.image} alt={person.alt} width={person.width} height={person.height} loading="lazy" decoding="async" />
        <ImageWatermark />
      </div>
      <div className="site-leader-copy"><h3>{person.name}</h3><p>{person.role}</p></div>
    </article>
  )

  return (
    <section className="site-section site-leadership" id="leadership" aria-labelledby="leadership-title">
      <div className="site-container">
        <div className="site-leadership-head">
          <SectionHeading
            number="05"
            eyebrow="Leadership"
            title={<>People responsible<br />for the work.</>}
            description="Company leadership and project planning."
            id="leadership-title"
          />
        </div>
        <div className="site-leadership-tree">
          {ceo && renderLeader(ceo, 0, 'site-leader-ceo')}
          <div className="site-tree-connector" aria-hidden="true"><span /></div>
          <div className="site-leadership-support">
            {team.map((person, index) => renderLeader(person, index + 1))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="site-section site-contact" id="contact" aria-labelledby="contact-title">
      <div className="site-container">
        <div className="site-contact-intro">
          <SectionHeading
            number="06"
            eyebrow="Contact"
            title={<>Have a project<br />in mind?</>}
            description="Let's discuss your engineering and fabrication requirements."
            id="contact-title"
          />
        </div>

        <div className="site-contact-layout">
          <div className="site-contact-offices">
            <address className="site-office">
              <p className="site-office-label">Main office</p>
              <h3>Lahore</h3>
              <p>H.No. 423/B, Safari Villa, Sector-B,<br />Bahria Town, Lahore, Pakistan.</p>
              <a href="tel:+923009671533">0300-9671533</a>
            </address>
            <address className="site-office">
              <p className="site-office-label">Branch office</p>
              <h3>Rahim Yar Khan</h3>
              <p>Manthar Road,<br />Rahim Yar Khan, Pakistan.</p>
              <a href="tel:+92685708582">068-5708582</a>
            </address>
          </div>

          <div className="site-contact-email-card">
            <p className="site-office-label">Project enquiries</p>
            <h3>Tell us what you’re working on.</h3>
            <p>Send your project enquiry directly to our team. Include the relevant scope and supporting details.</p>
            <a className="site-button site-button-primary" href={gmailComposeUrl('Project inquiry')} target="_blank" rel="noopener noreferrer">
              Email RAFIQUE in Gmail <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <span className="site-contact-email-list">
              {companyEmails.map((email) => <a key={email} href={`mailto:${email}`}>{email}</a>)}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const [copiedNumber, setCopiedNumber] = useState('')

  const copyPhone = async (phone) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(phone)
      } else {
        const field = document.createElement('textarea')
        field.value = phone
        field.setAttribute('readonly', '')
        field.style.position = 'fixed'
        field.style.opacity = '0'
        document.body.appendChild(field)
        field.select()
        const copied = document.execCommand('copy')
        field.remove()
        if (!copied) throw new Error('Copy command unavailable')
      }

      setCopiedNumber(phone)
      window.setTimeout(() => setCopiedNumber((current) => current === phone ? '' : current), 1800)
    } catch {
      setCopiedNumber(`error:${phone}`)
      window.setTimeout(() => setCopiedNumber((current) => current === `error:${phone}` ? '' : current), 1800)
    }
  }

  return (
    <footer className="site-footer">
      <div className="site-container site-footer-main">
        <div className="site-footer-brand">
          <a href="#home" aria-label="Back to RAFIQUE Fabrication home">
            <img src={landingLogo} alt="RAFIQUE Fabrication Engineering Works" width="220" height="75" loading="lazy" />
          </a>
          <p>Engineering and fabrication services shaped around industrial project requirements.</p>
          <span>Established 2008 · Pakistan</span>
        </div>
        <nav className="site-footer-links" aria-label="Footer navigation">
          <p>Explore</p>
          {navigation.map(({ label, href }) => <a href={href} key={href}>{label}</a>)}
        </nav>
        <div className="site-footer-services">
          <p>Services</p>
          {services.map((service) => <a href="#capabilities" key={service.title}>{service.title}</a>)}
        </div>
        <div className="site-footer-contact">
          <p>Contact</p>
          <span>H.No. 423/B, Safari Villa, Sector-B, Bahria Town, Lahore</span>
          <button className="site-footer-copy-phone" type="button" onClick={() => copyPhone('0300-9671533')} aria-label="Copy Lahore phone number">
            0300-9671533 {copiedNumber === '0300-9671533' ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          </button>
          {copiedNumber === '0300-9671533' && <span className="site-footer-copy-status" role="status" aria-live="polite">Phone number copied.</span>}
          {copiedNumber === 'error:0300-9671533' && <span className="site-footer-copy-status" role="status" aria-live="polite">Could not copy number. Please select and copy it.</span>}
          <span>Manthar Road, Rahim Yar Khan</span>
          <button className="site-footer-copy-phone" type="button" onClick={() => copyPhone('068-5708582')} aria-label="Copy Rahim Yar Khan phone number">
            068-5708582 {copiedNumber === '068-5708582' ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          </button>
          {copiedNumber === '068-5708582' && <span className="site-footer-copy-status" role="status" aria-live="polite">Phone number copied.</span>}
          {copiedNumber === 'error:068-5708582' && <span className="site-footer-copy-status" role="status" aria-live="polite">Could not copy number. Please select and copy it.</span>}
          {companyEmails.map((email) => <a key={email} href={`mailto:${email}`}>{email}</a>)}
        </div>
      </div>
      <div className="site-container site-footer-bottom">
        <span>Lahore &amp; Rahim Yar Khan, Pakistan</span>
        <span>© {new Date().getFullYear()} RAFIQUE Fabrication Engineering Works (PVT.) Ltd.</span>
      </div>
    </footer>
  )
}

export default function PublicLanding() {
  const [loaderVisible, setLoaderVisible] = useState(true)
  const dismissLoader = () => setLoaderVisible(false)

  useEffect(() => {
    document.body.classList.toggle('site-loading', loaderVisible)
    return () => document.body.classList.remove('site-loading')
  }, [loaderVisible])

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarsePointer = window.matchMedia('(pointer: coarse)')
    let lenis

    const updateScrollMode = () => {
      lenis?.destroy()
      lenis = undefined
      if (reducedMotion.matches || coarsePointer.matches) return

      lenis = new Lenis({ autoRaf: true, lerp: 0.12, wheelMultiplier: 0.98, smoothWheel: true, syncTouch: false, anchors: true })
    }

    updateScrollMode()
    reducedMotion.addEventListener('change', updateScrollMode)
    coarsePointer.addEventListener('change', updateScrollMode)
    return () => {
      reducedMotion.removeEventListener('change', updateScrollMode)
      coarsePointer.removeEventListener('change', updateScrollMode)
      lenis?.destroy()
    }
  }, [])

  useEffect(() => {
    const root = document.querySelector('.public-site')
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return undefined

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-revealed')
        observer.unobserve(entry.target)
      })
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 })

    const observeTargets = (node) => {
      if (node.nodeType !== Node.ELEMENT_NODE) return
      if (node.matches('[data-reveal]')) observer.observe(node)
      node.querySelectorAll('[data-reveal]').forEach((target) => observer.observe(target))
    }
    root.classList.add('has-motion')
    root.querySelectorAll('[data-reveal]').forEach((target) => observer.observe(target))
    const mutations = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach(observeTargets)))
    mutations.observe(root, { childList: true, subtree: true })
    return () => {
      mutations.disconnect()
      observer.disconnect()
      root.classList.remove('has-motion')
    }
  }, [])

  return (
    <div className="public-site" aria-busy={loaderVisible}>
      {loaderVisible && <PageLoader onComplete={dismissLoader} />}
      <div className="site-content" inert={loaderVisible}>
        <a className="site-skip-link" href="#main-content">Skip to content</a>
        <Header />
        <main id="main-content">
          <Hero />
          <About />
          <Capabilities />
          <ProjectReferences />
          <WorkApproach />
          <Leadership />
          <Contact />
        </main>
        <Footer />
      </div>
    </div>
  )
}
