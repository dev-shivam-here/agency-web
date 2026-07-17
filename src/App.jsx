import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Lenis from 'lenis'
import GenesisCanvas from './components/GenesisCanvas.jsx'

const services = [
  {
    number: '01',
    title: 'Web development',
    copy: 'Editorial websites and conversion-led platforms with sharp interaction design and dependable engineering.',
    tags: ['React', 'Commerce', 'CMS'],
  },
  {
    number: '02',
    title: 'App development',
    copy: 'Useful, intuitive mobile and web applications shaped around the people who use them every day.',
    tags: ['iOS / Android', 'SaaS', 'Product'],
  },
  {
    number: '03',
    title: 'Web3 development',
    copy: 'Wallet-aware products, token experiences and blockchain interfaces that make complex systems feel simple.',
    tags: ['dApps', 'Smart contracts', 'Web3 UX'],
  },
  {
    number: '04',
    title: 'Paid growth',
    copy: 'Creative testing and focused ad campaigns that turn attention into measurable, sustainable momentum.',
    tags: ['Meta', 'Google', 'Creative'],
  },
]

const process = [
  ['Discover', 'We find the real opportunity: audience, friction, goals and the signal hidden inside the noise.'],
  ['Design', 'We turn the strategy into a visual and interaction system people understand instinctively.'],
  ['Build', 'We engineer fast, resilient products with clean foundations and room to evolve.'],
  ['Launch', 'We release with confidence, instrument the right data and learn from real behaviour.'],
  ['Grow', 'We refine the product and scale acquisition around what is proven to work.'],
]

const projects = [
  {
    title: 'Northstar',
    type: 'Fintech mobile product',
    metric: '+63%',
    result: 'faster onboarding',
    image: '/projects/northstar.svg',
    tone: 'Pine / Product',
  },
  {
    title: 'Relay',
    type: 'B2B SaaS platform',
    metric: '2.4×',
    result: 'activation rate',
    image: '/projects/relay.svg',
    tone: 'Brass / Platform',
  },
  {
    title: 'Sable Chain',
    type: 'Web3 ecosystem',
    metric: '31k',
    result: 'connected wallets',
    image: '/projects/sable.svg',
    tone: 'Slate / Protocol',
  },
  {
    title: 'Verda',
    type: 'Paid growth system',
    metric: '−38%',
    result: 'cost per acquisition',
    image: '/projects/verda.svg',
    tone: 'Ivory / Growth',
  },
]

const culture = [
  ['Product minds', 'We ask why before we decide how. Every screen starts with the person on the other side.'],
  ['Creative technologists', 'Design and engineering work together from day one, not across a hand-off.'],
  ['Growth strategists', 'We connect product decisions to distribution, measurement and commercial reality.'],
]

function StageLabel({ number, children }) {
  return (
    <div className="stage-label">
      <span>Stage {number}</span>
      <i />
      <span>{children}</span>
    </div>
  )
}

function Reveal({ children, className = '', delay = 0 }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.7, delay: shouldReduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3 9h11M10 4l5 5-5 5" />
    </svg>
  )
}

function OrbitMark() {
  return (
    <span className="orbit-mark" aria-hidden="true">
      <span />
      <i />
    </span>
  )
}

function CursorAura() {
  const cursorRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return undefined
    const move = (event) => {
      if (!cursorRef.current) return
      cursorRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  return <div className="cursor-aura" ref={cursorRef} aria-hidden="true" />
}

export default function App() {
  const progressRef = useRef(0)
  const [activeStage, setActiveStage] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return undefined

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
    })
    let frame
    const raf = (time) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
    }
  }, [])

  useEffect(() => {
    const sections = [...document.querySelectorAll('[data-stage]')]
    let sectionTops = []
    let previousStage = -1

    const update = () => {
      const y = window.scrollY
      let stage = 0
      let local = 0

      sectionTops.forEach((start, index) => {
        const next = sectionTops[index + 1] ?? document.documentElement.scrollHeight - window.innerHeight
        if (y >= start) {
          stage = index
          local = Math.min(1, Math.max(0, (y - start) / Math.max(1, next - start)))
        }
      })

      progressRef.current = Math.min(1, (stage + local) / 6)
      document.documentElement.style.setProperty('--story-progress', progressRef.current)
      if (stage !== previousStage) {
        previousStage = stage
        setActiveStage(stage)
      }
    }

    const measure = () => {
      sectionTops = sections.map((section) => section.offsetTop)
      update()
    }

    measure()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <>
      <CursorAura />
      <header className="site-header">
        <a href="#top" className="brand" aria-label="Growth Orbit home">
          <OrbitMark />
          <span>Growth Orbit</span>
        </a>

        <nav id="main-navigation" className={menuOpen ? 'nav-open' : ''} aria-label="Main navigation">
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#process" onClick={() => setMenuOpen(false)}>Process</a>
          <a href="#work" onClick={() => setMenuOpen(false)}>Work</a>
          <a href="#contact" onClick={() => setMenuOpen(false)} className="nav-cta">Start a project</a>
        </nav>

        <button
          className="menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          aria-label="Toggle menu"
          onClick={() => setMenuOpen((value) => !value)}
        >
          <span /><span />
        </button>
      </header>

      <div className="canvas-shell" aria-hidden="true">
        <GenesisCanvas progressRef={progressRef} />
        <div className="canvas-caption">
          <span>Genesis form</span>
          <span>0{activeStage} / 06</span>
        </div>
      </div>

      <div className="story" id="top">
        <section className="story-section hero" data-stage="0">
          <div className="section-inner hero-inner">
            <StageLabel number="00">The first signal</StageLabel>
            <Reveal>
              <h1>Ideas, built to<br /><em>move.</em></h1>
            </Reveal>
            <Reveal delay={0.12} className="hero-bottom">
              <p>We build digital products and growth systems that turn ambitious ideas into lasting momentum.</p>
              <a className="text-link" href="#services">Enter our orbit <ArrowIcon /></a>
            </Reveal>
            <div className="scroll-cue" aria-hidden="true">
              <span>Scroll to evolve</span>
              <i />
            </div>
          </div>
        </section>

        <section className="story-section intro" id="services" data-stage="1">
          <div className="section-inner">
            <StageLabel number="01">Structure</StageLabel>
            <Reveal>
              <p className="overline">We are Growth Orbit Agency</p>
              <h2>We give bold ideas<br /><em>the right gravity.</em></h2>
              <p className="lead">Strategy, design, engineering and paid growth — brought into one focused team. We do not just ship the product. We shape the system that helps it find an audience.</p>
            </Reveal>

            <div className="service-grid">
              {services.map((service, index) => (
                <Reveal key={service.title} className="service-card" delay={index * 0.05}>
                  <div className="card-top">
                    <span>{service.number}</span>
                    <span className="service-dot" />
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.copy}</p>
                  <div className="tag-row">
                    {service.tags.map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="story-section process-section" id="process" data-stage="2">
          <div className="section-inner">
            <StageLabel number="02">Momentum</StageLabel>
            <Reveal>
              <p className="overline">One connected process</p>
              <h2>From uncertainty<br />to <em>forward motion.</em></h2>
            </Reveal>

            <div className="process-list">
              {process.map(([title, copy], index) => (
                <Reveal className="process-item" key={title}>
                  <span className="process-number">0{index + 1}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{copy}</p>
                  </div>
                  <span className="process-pulse" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="story-section work-section" id="work" data-stage="3">
          <div className="section-inner">
            <StageLabel number="03">Expansion</StageLabel>
            <Reveal className="work-heading">
              <div>
                <p className="overline">Selected directions</p>
                <h2>One idea becomes<br /><em>many outcomes.</em></h2>
              </div>
              <p>Concept case studies for layout preview. Replace them with your own projects when ready.</p>
            </Reveal>

            <div className="project-list">
              {projects.map((project, index) => (
                <Reveal className="project-card" key={project.title}>
                  <div className="project-art">
                    <img src={project.image} alt={`Abstract artwork for ${project.title}`} loading="lazy" />
                    <span className="concept-chip">Concept 0{index + 1}</span>
                  </div>
                  <div className="project-details">
                    <div>
                      <p>{project.type}</p>
                      <h3>{project.title}</h3>
                    </div>
                    <div className="metric">
                      <strong>{project.metric}</strong>
                      <span>{project.result}</span>
                    </div>
                    <span className="project-link" aria-hidden="true">
                      <ArrowIcon />
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="story-section culture-section" data-stage="4">
          <div className="section-inner">
            <StageLabel number="04">The people</StageLabel>
            <Reveal>
              <p className="overline">Small team, wide perspective</p>
              <h2>Made by people who<br /><em>care about the details.</em></h2>
              <p className="lead">We work as one senior, cross-functional team around the problem — curious enough to challenge it and practical enough to solve it.</p>
            </Reveal>

            <div className="culture-grid">
              {culture.map(([title, copy], index) => (
                <Reveal className="culture-card" key={title} delay={index * 0.08}>
                  <div className={`culture-orb culture-orb-${index + 1}`}><span>0{index + 1}</span></div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="story-section proof-section" data-stage="5">
          <div className="section-inner">
            <StageLabel number="05">Refined</StageLabel>
            <Reveal>
              <p className="overline">What we optimise for</p>
              <h2>Work that performs<br />under <em>real light.</em></h2>
            </Reveal>

            <div className="proof-grid">
              <Reveal className="proof-quote">
                <span className="quote-mark">“</span>
                <blockquote>Clarity over clutter. Momentum over theatre. A product should feel beautiful — and make the next action obvious.</blockquote>
                <p>Our operating principle</p>
              </Reveal>
              <div className="proof-stats">
                <Reveal className="proof-stat">
                  <strong>01</strong><span>accountable team from strategy to scale</span>
                </Reveal>
                <Reveal className="proof-stat">
                  <strong>04</strong><span>connected disciplines, without the hand-offs</span>
                </Reveal>
                <Reveal className="proof-stat">
                  <strong>∞</strong><span>room for the product to keep evolving</span>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        <section className="story-section contact-section" id="contact" data-stage="6">
          <div className="section-inner contact-inner">
            <StageLabel number="06">Open orbit</StageLabel>
            <Reveal>
              <p className="overline">Have something ambitious in mind?</p>
              <h2>Let’s build what<br /><em>comes next.</em></h2>
            </Reveal>

            <Reveal className="contact-layout">
              <div className="contact-copy">
                <p>Tell us what you are making, where it is stuck, or how far you want it to travel. We’ll come back with a clear next step.</p>
                <div className="availability"><span /> Currently taking on select projects</div>
              </div>

              {submitted ? (
                <div className="form-success" role="status">
                  <span>Brief captured</span>
                  <h3>Your idea is officially in orbit.</h3>
                  <p>This demo form is ready to connect to your preferred inbox or CRM before launch.</p>
                  <button type="button" onClick={() => setSubmitted(false)}>Send another</button>
                </div>
              ) : (
                <form className="contact-form" onSubmit={handleSubmit}>
                  <label>
                    <span>Your name</span>
                    <input required name="name" type="text" placeholder="Name or company" />
                  </label>
                  <label>
                    <span>Email address</span>
                    <input required name="email" type="email" placeholder="you@company.com" />
                  </label>
                  <label>
                    <span>What are we building?</span>
                    <select name="service" defaultValue="">
                      <option value="" disabled>Select a service</option>
                      <option>Website</option>
                      <option>Web or mobile app</option>
                      <option>Web3 product</option>
                      <option>Paid growth campaign</option>
                      <option>A connected mix</option>
                    </select>
                  </label>
                  <label>
                    <span>The short version</span>
                    <textarea required name="message" rows="3" placeholder="A few lines about the idea, goal and timing…" />
                  </label>
                  <span className="form-note">Preview form — connect your inbox or CRM before launch.</span>
                  <button className="submit-button" type="submit">
                    Send project brief <ArrowIcon />
                  </button>
                </form>
              )}
            </Reveal>

            <footer>
              <a href="#top" className="footer-brand"><OrbitMark /> Growth Orbit Agency</a>
              <p>Web · Apps · Web3 · Growth</p>
              <div><a href="#services">Services</a><a href="#work">Work</a><a href="#top">Back to top ↑</a></div>
            </footer>
          </div>
        </section>
      </div>
    </>
  )
}
