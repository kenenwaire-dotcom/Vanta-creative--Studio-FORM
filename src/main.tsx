import { Nav } from './Film'
import React, { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Story } from './Story'
import { Studio, Saved, Compare, type BookingType } from './Studio'
import { Journey } from './Journey'
import { Consultation } from './Consultation'
import { TestDrive } from './TestDrive'
import { Icon, Logo, Action } from './ui'
import { read, write, initial, valid, type CarConfig } from './data'
import './styles.css'
import './motion.css'

const chapters = [
  'overview',
  'design',
  'engineering',
  'charging',
  'models',
  'specifications',
  'philosophy',
]

const pages: Record<string, string> = {
  configure: 'Build & Price',
  compare: 'Compare Models',
  saved: 'Saved Builds',
  consult: 'Book a Consultation',
  drive: 'Book a Test Drive',
}

type PanelState = null | 'menu' | { type: BookingType; model: number }

const route = () => location.hash.slice(1) || 'overview'

function App() {
  const [path, setPath] = useState(route),
    [active, highlight] = useState<string | undefined>(path),
    [top, atTop] = useState(true)
  const [panel, show] = useState<PanelState>(null)
  const menuWrap = useRef<HTMLDivElement | null>(null)
  const [config, set] = useState<CarConfig>(() =>
    read('config', initial, valid),
  )
  const [saved, store] = useState<CarConfig[]>(() =>
    read(
      'saved',
      [],
      (v): v is CarConfig[] => Array.isArray(v) && v.every(valid),
    ),
  )
  const [storage, status] = useState(true)
  const [ids, setIds] = useState<number[]>([0, 1, 2]),
    [diff, toggle] = useState(false)
  const update = (c: CarConfig) => {
    set(c)
    status(write('config', c))
  }
  function changeSaved(items: CarConfig[]) {
    store(items)
    status(write('saved', items))
  }
  const configure = (model: number) => {
    update({ ...config, model })
    location.hash = 'configure'
  }
  const book = (type: BookingType, model = config.model) => {
    if (type === 'consult' || type === 'drive') {
      if (model !== config.model) update({ ...config, model })
      show(null)
      location.hash = type
      return
    }
    show({ type, model })
  }
  const close = () => show(null)
  const page = path.split('/')[0]
  const home = chapters.includes(page)
  const links: [string, string][] = [
    ['overview', 'Overview'],
    ['design', 'Design'],
    ['engineering', 'Performance'],
    ['models', 'Models'],
  ]
  const extraLinks: [string, string][] = [
    ['charging', 'Charging & Range'],
    ['compare', 'Compare Models'],
    ['specifications', 'Specs'],
    ['philosophy', 'Our Story'],
    ['saved', 'Saved Builds'],
  ]
  const allLinks: [string, string][] = [...links, ...extraLinks]
  useEffect(() => {
    const change = () => {
      setPath(route())
      show(null)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useLayoutEffect(() => {
    document.title = home
      ? 'FORM 01 — All-Electric Grand Tourer'
      : 'FORM 01 — ' + (pages[page] || 'Not found')
    if (home && page !== 'overview')
      document.getElementById(page)?.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
    document
      .querySelector<HTMLElement>(
        home && page !== 'overview' ? '#' + page : 'main',
      )
      ?.focus({ preventScroll: true })
  }, [path])
  useEffect(() => {
    const onScroll = () => {
      atTop(window.scrollY < 25)
      if (home)
        highlight(
          chapters
            .filter(
              (id) =>
                id === 'overview' ||
                (document.getElementById(id)?.getBoundingClientRect().top ??
                  Infinity) <
                  innerHeight * 0.35,
            )
            .pop(),
        )
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('arrived')
            observer.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px 6% 0px' },
    )
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [home])
  useEffect(() => {
    if (panel !== 'menu') return
    const onPointerDown = (e: PointerEvent) => {
      if (menuWrap.current && !menuWrap.current.contains(e.target as Node))
        show(null)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') show(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [panel])
  const nav = (items: [string, string][]) =>
    items.map(([id, title]) => (
      <a
        key={id}
        aria-current={(home ? active : page) === id ? 'location' : undefined}
        href={'#' + id}
        onClick={() => {
          close()
          if (id === path && id === 'overview') scrollTo({ top: 0 })
        }}
      >
        {title}
      </a>
    ))
  const actions = (
    <>
      <a
        href="#drive"
        aria-current={page === 'drive' ? 'location' : undefined}
        onClick={close}
      >
        Book a Test Drive
      </a>
      <a
        href="#consult"
        aria-current={page === 'consult' ? 'location' : undefined}
        onClick={close}
      >
        Book a Consultation
      </a>
      <a href="#configure" onClick={close}>
        Build Your 01
      </a>
    </>
  )
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.querySelector<HTMLElement>('main')?.focus()
        }}
      >
        Jump to main content
      </a>
      <header className={home && top ? 'clear' : ''}>
        <a
          href="#overview"
          aria-label="FORM 01 home"
          onClick={() => {
            if (path === 'overview') scrollTo({ top: 0 })
          }}
        >
          <Logo />
        </a>
        <Nav active={home ? active : page}>{nav(links)}</Nav>
        <div>
          {page === 'configure' ? (
            <Action href="#saved" style="white">
              Saved Builds
            </Action>
          ) : (
            <Action href="#configure" style="white">
              Build Yours
            </Action>
          )}
          <div className="nav-menu-wrap" ref={menuWrap}>
            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={panel === 'menu'}
              aria-controls="nav-dropdown"
              className="hamburger"
              onClick={() => show(panel === 'menu' ? null : 'menu')}
            >
              <Icon name={panel === 'menu' ? 'close' : 'menu'} size={27} />
            </button>
            {panel === 'menu' && (
              <div id="nav-dropdown" className="nav-dropdown">
                <nav aria-label="All site sections">
                  <div className="nav-dropdown-primary">{nav(links)}</div>
                  {nav(extraLinks)}
                </nav>
                <div className="nav-dropdown-actions">{actions}</div>
              </div>
            )}
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={home ? 'home' : ''}>
        {home ? (
          <Story configure={configure} book={book} />
        ) : page === 'configure' ? (
          <Studio
            key={path}
            config={config}
            update={update}
            saved={saved}
            save={(c) => changeSaved([c, ...saved])}
            storage={storage}
            book={book}
            interior={path === 'configure/interior'}
          />
        ) : page === 'saved' ? (
          <Saved
            saved={saved}
            update={update}
            storage={storage}
            remove={(i) => changeSaved(saved.filter((_, j) => i !== j))}
            book={book}
          />
        ) : page === 'compare' ? (
          <Compare
            configure={configure}
            ids={ids}
            set={setIds}
            diff={diff}
            toggle={toggle}
          />
        ) : page === 'consult' ? (
          <Consultation config={config} book={book} />
        ) : page === 'drive' ? (
          <TestDrive config={config} configure={configure} />
        ) : (
          <section className="home-card pad light page not-found">
            <h1>Page not found</h1>
            <Action href="#overview">Back to FORM 01</Action>
          </section>
        )}
      </main>
      {page !== 'configure' && (
        <footer className="home-card dark pad home-footer">
          <a
            href="#overview"
            aria-label="Return to top"
            onClick={() => {
              if (path === 'overview') scrollTo({ top: 0 })
            }}
          >
            <Logo />
          </a>
          <nav aria-label="Footer navigation">{nav(allLinks)}</nav>
          <div>{actions}</div>
          <small>
            FORM is a concept car brand created for demonstration. All specs,
            prices, and booking flows are for preview only.
          </small>
        </footer>
      )}
      {panel && panel !== 'menu' && (
        <Journey
          key={panel.type}
          consult={() => book('consult')}
          revisit={() => {
            close()
            location.hash = 'configure'
          }}
          type={panel.type}
          config={{ ...config, model: panel.model }}
          close={close}
        />
      )}
    </>
  )
}

const rootEl = document.getElementById('root')
if (rootEl) createRoot(rootEl).render(<App />)
