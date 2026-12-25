import {
  Proportions,
  Wind,
  Sprint,
  Scenes,
  Battery,
  ChargePreview,
} from './Experiments'
import { Sound, Beams, stopTone } from './Film'
import { Vectoring } from './Vectoring'
import React, { useState, useEffect, useRef } from 'react'
import { Action, Photo, Icon, Arrows, useSwipe } from './ui'
import { models, specs, NGN, initial } from './data'
import { DisplayCar } from './Showroom'
import { media } from './media'
import type { BookingType } from './Studio'

const frames: [string, string][] = [
  ['hero', 'Silver Metallic FORM 01 from a front three-quarter angle'],
  ['rear', 'Full-width rear light bar and lower diffuser'],
  ['cabin', 'Tan leather interior with machined center console'],
  ['road', 'FORM 01 cruising along an open highway at dusk'],
]

function NumberLift({ value }: { value: number }) {
  const el = useRef<HTMLSpanElement | null>(null)
  useEffect(() => {
    const node = el.current
    if (!node || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const ob = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      ob.disconnect()
      const start = performance.now()
      function tick(t: number) {
        if (!node) return
        const p = Math.min(1, (t - start) / 1050)
        node.textContent = (value * (1 - (1 - p) ** 4)).toFixed(
          value % 1 ? 1 : 0,
        )
        if (p < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    ob.observe(node)
    return () => {
      ob.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])
  return <span ref={el}>{value}</span>
}

let entered = false

function Opening() {
  const [selected, set] = useState(0)
  const [intro, play] = useState(
    !entered &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      ['', '#overview'].includes(location.hash),
  )
  const [run, rerun] = useState(0)
  const replay = () => {
    set(0)
    rerun((n) => n + 1)
    play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  }
  useEffect(() => {
    if (!intro) return
    const end = setTimeout(() => play(false), 4000)
    const skip = () => {
      if (scrollY > 80) {
        play(false)
        stopTone()
      }
    }
    window.addEventListener('scroll', skip)
    return () => {
      clearTimeout(end)
      window.removeEventListener('scroll', skip)
    }
  }, [intro, run])
  const move = (d: number) => {
    play(false)
    set((s) => (s + d + frames.length) % frames.length)
  }
  const swipe = useSwipe(move)
  useEffect(() => {
    entered = true
    const stop = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        play(false)
        stopTone()
      }
    }
    window.addEventListener('keydown', stop)
    return () => window.removeEventListener('keydown', stop)
  }, [])
  return (
    <section
      className={'home-card opening frame' + selected + (intro ? ' intro' : '')}
      {...swipe}
      onPointerDown={(e) => {
        if (!(e.target as Element).closest('button')) play(false)
      }}
      aria-label="FORM 01 showcase gallery"
    >
      <div className="film-controls">
        {intro && (
          <button
            className="skip-film"
            onClick={() => {
              play(false)
              stopTone()
            }}
          >
            Skip intro <Icon size={14} />
          </button>
        )}
        <Sound replay={replay} />
      </div>
      <div key={run} className="shots" aria-live="polite">
        {frames.map(([name, alt], i) => (
          <div
            key={name}
            className={'shot ' + (selected === i ? 'visible' : '')}
            aria-hidden={selected !== i}
          >
            <Photo
              name={name}
              alt={alt}
              eager
              fetchPriority={i === 0 ? 'high' : 'low'}
            />
            {i === 0 && intro && <Beams />}
          </div>
        ))}
      </div>
      <div className="headline">
        <h1>FORM 01</h1>
      </div>
      <div className="dash">
        <a className="figures" href="#compare">
          {(
            [
              [models[2].time, 's', '0–60 mph'],
              [models[2].power, 'hp', 'Horsepower'],
              [models[0].range, 'mi', 'Max range'],
            ] as [number, string, string][]
          ).map(([v, u, title]) => (
            <div key={title}>
              <div>
                <NumberLift value={v} /> <small>{u}</small>
              </div>
              <span>{title}</span>
            </div>
          ))}
        </a>
        <a href="#design" className="scroll" aria-label="Scroll to design">
          <Icon rotate={90} />
        </a>
        <div className="gallery">
          <Arrows move={move} />
        </div>
      </div>
    </section>
  )
}

function Design() {
  return (
    <section tabIndex={-1} id="design" className="card-stack">
      <Proportions />
      <div className="home-card pad light">
        <div className="chapter reveal">
          <div>
            <h2>One continuous line.</h2>
          </div>
          <p>
            Starting from a low hood, the roofline flows smoothly to the rear
            without a break. Short overhangs push each wheel to the corners,
            giving all four seats generous room.
          </p>
        </div>
        <div className="pair">
          <figure className="reveal">
            <Photo
              name="shoulder"
              alt="Sculpted rear quarter panel and flush door handles"
            />
            <figcaption>
              <h3>Smooth aluminum</h3>
              <p>
                Flush door handles sit flat against the body. At highway
                speeds, the air suspension lowers the car by 0.6 inches to cut
                drag.
              </p>
            </figcaption>
          </figure>
          <figure className="reveal">
            <Photo
              name="light"
              alt="Slim LED headlight sitting above a vertical air intake"
            />
            <figcaption>
              <h3>Slim headlights</h3>
              <p>
                Slim LED headlights follow the front hood line. Just below,
                vertical air vents channel airflow cleanly around the front
                wheels.
              </p>
            </figcaption>
          </figure>
        </div>
      </div>
      <Wind />
      <Scenes />
      <div className="home-card interior-story dark">
        <Photo
          name="cabin"
          alt="Four-seat grand tourer interior trimmed in tan leather and brushed aluminum"
        />
        <div className="reveal">
          <h2>A clear view ahead.</h2>
          <p>
            A low dashboard keeps the road ahead wide open. Between the front
            seats, a floating center console puts a solid metal dial right at
            your fingertips.
          </p>
        </div>
      </div>
      <div className="home-card material dark pad">
        <div className="reveal">
          <h2>Made to be touched.</h2>
          <p>
            Breathable perforated leather stays comfortable on long drives. A
            precision-machined dial anchors the center console. Pair three
            leather colors with aluminum, walnut, or titanium trim.
          </p>
          <Action href="#configure/interior" style="line">
            Explore the interior
          </Action>
        </div>
        <Photo
          className="reveal"
          name="console"
          alt="Machined metal rotary dial set beside stitched leather"
        />
      </div>
    </section>
  )
}

const components: [number, number, string, string][] = [
  [
    54,
    50,
    'Battery pack',
    'A 112 kWh battery rests flat between both axles. Direct liquid channels run under every cell bank to keep temperatures steady during fast charging.',
  ],
  [
    22,
    62,
    'Front motor',
    'Fitted to the S and RS, a compact front motor engages instantly for extra grip. Once cruising on the highway, it disconnects to save energy.',
  ],
  [
    77,
    34,
    'Rear drive',
    'The S shown here uses a single rear motor. The RS splits power across twin rear motors, sending extra torque to the outside wheel through corners.',
  ],
  [
    67,
    23,
    'Air suspension',
    'Four-corner air springs keep the car level under any load. Switch to Sport mode to lower the ride height and firm up handling.',
  ],
]

function Engineering() {
  const [index, set] = useState(0)
  const [shell, expose] = useState(0)
  const platform = useRef<HTMLDivElement | null>(null),
    manual = useRef(false)
  function scan(value: number | string) {
    manual.current = true
    expose(+value)
  }
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    const update = () => {
      if (manual.current || reduced.matches || !platform.current) return
      const { top } = platform.current.getBoundingClientRect()
      expose(
        Math.round(
          Math.min(100, Math.max(0, (top / innerHeight - 0.27) * 190)),
        ),
      )
    }
    function schedule() {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', schedule, { passive: true })
    update()
    return () => {
      window.removeEventListener('scroll', schedule)
      cancelAnimationFrame(raf)
    }
  }, [])
  return (
    <section tabIndex={-1} id="engineering" className="card-stack">
      <div className="home-card dark performance-card">
        <div className="speed">
          <Photo
            name="road"
            alt="FORM 01 accelerating across an empty desert highway"
          />
          <div className="reveal">
            <h2>
              <NumberLift value={models[2].power} /> <small>hp</small>
            </h2>
          </div>
        </div>
        <Sprint />
      </div>
      <div className="home-card pad tech dark">
        <div className="chapter reveal">
          <div>
            <h2>Under the surface.</h2>
          </div>
          <p>
            Every 01 starts with a flat floor-mounted battery and electric drive
            units. Explore the dual-motor 01 S layout below.
          </p>
        </div>
        <div className="platform" ref={platform}>
          <Photo
            name="chassis"
            alt="Cutaway view of the dual-motor S chassis revealing its battery pack"
          />
          <Photo
            name="shell"
            className="shell"
            alt=""
            style={{ clipPath: 'inset(0 0 0 ' + (100 - shell) + '%)' }}
          />
          {components.map(([x, y, title], i) => (
            <button
              key={title}
              style={{ left: x + '%', top: y + '%' }}
              onClick={() => {
                scan(0)
                set(i)
              }}
              aria-label={title}
              aria-pressed={i === index}
            >
              <Icon name={index === i ? 'check' : 'plus'} size={18} />
            </button>
          ))}
        </div>
        <label className="scanner">
          <span>Chassis</span>
          <input
            type="range"
            min="0"
            max="100"
            value={shell}
            aria-label="Blend between chassis and exterior"
            onChange={(e) => scan(e.target.value)}
          />
          <span>Exterior</span>
        </label>
        <div className="selector">
          {components.map((item, i) => (
            <button
              aria-pressed={i === index}
              key={i}
              onClick={() => {
                scan(0)
                set(i)
              }}
            >
              {item[2]}
            </button>
          ))}
        </div>
        <div className="component" aria-live="polite">
          <h3>{components[index][2]}</h3>
          <p key={index}>{components[index][3]}</p>
        </div>
        <Vectoring />
        <Battery />
      </div>
    </section>
  )
}

function Charging() {
  const [model, pick] = useState(1),
    [soc, charge] = useState(80),
    [temp, climate] = useState(70),
    [route, road] = useState(1)
  const mi = Math.round(
    ((models[model].range * soc) / 100) *
      [1.05, 1, 0.84][route] *
      (1 - Math.max(0, Math.abs(temp - 70) - 5) * 0.004),
  )
  return (
    <section tabIndex={-1} id="charging" className="home-card pad light charge">
      <div className="reveal">
        <h2>Fast, easy charging.</h2>
        <p>
          At a 350 kW fast charger, the 900-volt battery charges from 10% to 80%
          in about 18 minutes. With an 11 kW home charger, the same charge takes
          around eight hours.
        </p>
        <svg
          viewBox="0 0 420 160"
          className="curve"
          role="img"
          aria-label="Sample DC fast-charge graph climbing from 10 to 80 percent in 18 minutes"
        >
          <path
            d="M25 8V130H405M25 21H405M25 114H405M215 21V130M405 21V130"
            stroke="#b6b5b0"
            fill="none"
            strokeDasharray="3 4"
          />
          <path
            d="M25 114Q108 75 210 46T405 21"
            stroke="#ed4e0b"
            strokeWidth="2"
            fill="none"
          />
          <circle cx="405" cy="21" r="5" fill="#ed4e0b" />
          <text x="27" y="14">
            80%
          </text>
          <text x="27" y="102">
            10%
          </text>
          <text x="25" y="150">
            0 min
          </text>
          <text x="205" y="150">
            9 min
          </text>
          <text x="365" y="150">
            18 min
          </text>
        </svg>
        <p className="note">
          All numbers shown are concept estimates. Real-world range and charge
          speed vary with speed, weather, and charger power.
        </p>
      </div>
      <div className="estimator reveal">
        <h3>Range calculator</h3>
        <output aria-live="polite">
          {mi} <small>mi</small>
        </output>
        <ChargePreview soc={soc} charge={charge} />
        <label>
          Model
          <select value={model} onChange={(e) => pick(+e.target.value)}>
            {models.map((m, i) => (
              <option key={i} value={i}>
                FORM {m.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Driving style
          <select value={route} onChange={(e) => road(+e.target.value)}>
            {['City', 'Mixed', 'Highway'].map((s, i) => (
              <option key={i} value={i}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label>
          Battery level <b>{soc}%</b>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={soc}
            onChange={(e) => charge(+e.target.value)}
          />
        </label>
        <label>
          Outside temperature <b>{temp}°F</b>
          <input
            type="range"
            min="-10"
            max="110"
            step="5"
            value={temp}
            onChange={(e) => climate(+e.target.value)}
          />
        </label>
      </div>
    </section>
  )
}

interface ModelCardTheme {
  paint: number
  wheel: number
  scene: string
  backdrop: string
  tint: string
  muted: string
  hardware: string
}

const modelCards: ModelCardTheme[] = [
  {
    paint: 1,
    wheel: 0,
    scene: 'pure',
    backdrop: 'courtyard',
    tint: '#CED8E1',
    muted: '#36414B',
    hardware: 'Air suspension',
  },
  {
    paint: 0,
    wheel: 1,
    scene: 'studio',
    backdrop: '',
    tint: '#DFD8CE',
    muted: '#4A443C',
    hardware: 'Air suspension',
  },
  {
    paint: 2,
    wheel: 2,
    scene: 'dusk',
    backdrop: 'sunset',
    tint: '#E2CFC3',
    muted: '#4E3F37',
    hardware: 'Carbon-ceramic',
  },
]

export interface StoryProps {
  configure: (model: number) => void
  book: (type: BookingType, model?: number) => void
}

export function Models({ configure, book }: StoryProps) {
  const [model, set] = useState(1),
    m = models[model]
  return (
    <section tabIndex={-1} id="models" className="home-card pad models">
      <div className="chapter">
        <div>
          <h2>Choose your 01.</h2>
        </div>
        <Action href="#compare" style="line">
          Compare models
        </Action>
      </div>
      <div className="model-cards">
        {models.map((item, i) => {
          const card = modelCards[i]
          const active = i === model
          const rows: [string, string, string, string][] = [
            [
              item.time.toFixed(1) + ' s',
              '0–60 mph',
              item.speed + ' mph',
              'Top speed',
            ],
            [
              item.power + ' hp',
              'Horsepower',
              item.torque + ' lb-ft',
              item.motors + (item.motors === 'One' ? ' motor' : ' motors'),
            ],
            [
              item.range + ' mi',
              'Estimated range',
              '112 kWh',
              '18 min fast charge',
            ],
            [NGN(item.price), 'Starting price', '900 V', card.hardware],
          ]
          return (
            <article
              key={item.name}
              className={'model-card' + (active ? ' active' : '')}
              style={
                {
                  '--card-bg': card.tint,
                  '--card-muted': card.muted,
                } as React.CSSProperties
              }
              onClick={() => set(i)}
            >
              <div
                className={'model-card-media scene-' + card.scene}
                style={
                  card.backdrop
                    ? ({
                        '--card-backdrop':
                          'url(' + media(card.backdrop) + ')',
                      } as React.CSSProperties)
                    : undefined
                }
              >
                <DisplayCar
                  frame={2}
                  c={{
                    ...initial,
                    model: i,
                    paint: card.paint,
                    wheel: card.wheel,
                  }}
                  lit
                />
                <button
                  type="button"
                  className="card-launch"
                  aria-label={'Configure FORM ' + item.name}
                  title={'Configure FORM ' + item.name}
                  onClick={(e) => {
                    e.stopPropagation()
                    configure(i)
                  }}
                >
                  <Icon name="up" size={17} />
                </button>
              </div>
              <div className="model-card-body">
                <div className="model-card-head">
                  <h3>FORM {item.name}</h3>
                  <div className="model-card-meta">
                    <span>{item.drive}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.motors}{' '}
                      {item.motors === 'One' ? 'motor' : 'motors'}
                    </span>
                  </div>
                  <p>{item.description}</p>
                </div>
                <dl className="model-card-specs">
                  {rows.map(([metric, title, detailTop, detailBottom]) => (
                    <div key={title} className="model-card-row">
                      <dt className="row-metric">{metric}</dt>
                      <dd className="row-label">{title}</dd>
                      <dd className="row-sub">
                        <span>{detailTop}</span>
                        <span>{detailBottom}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="model-card-actions">
                  <Action
                    onClick={(e) => {
                      e.stopPropagation()
                      configure(i)
                    }}
                  >
                    Configure
                  </Action>
                  <Action
                    style="line"
                    onClick={(e) => {
                      e.stopPropagation()
                      book('drive', i)
                    }}
                  >
                    Test drive
                  </Action>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      <section tabIndex={-1} id="specifications">
        <div className="specs-head">
          <h3>Full specifications</h3>
          <div className="selector" role="group" aria-label="Select model">
            {models.map((item, i) => (
              <button key={i} aria-pressed={i === model} onClick={() => set(i)}>
                {item.name}
              </button>
            ))}
          </div>
        </div>
        {specs.map(([title, rows]) => (
          <details key={title}>
            <summary>
              {title}
              <Icon name="plus" />
            </summary>
            <dl>
              {rows.map(([label, fn]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{fn(m)}</dd>
                </div>
              ))}
            </dl>
          </details>
        ))}
        <p className="note">
          All specs and prices are estimates. Top numbers show 01 RS horsepower
          and 0–60 time alongside 01 Pure max range. Options, taxes, and
          delivery are not included.
        </p>
      </section>
    </section>
  )
}

export function Story({ configure, book }: StoryProps) {
  return (
    <>
      <Opening />
      <Design />
      <Engineering />
      <Charging />
      <Models configure={configure} book={book} />
      <section
        tabIndex={-1}
        id="philosophy"
        className="home-card dark philosophy"
      >
        <Photo
          name="court"
          alt="FORM 01 parked inside a quiet concrete courtyard"
        />
        <div className="chapter pad reveal">
          <div>
            <h2>Built for long drives.</h2>
          </div>
          <div>
            <p>
              Every detail of the FORM 01 is designed for hour six behind the
              wheel: how the armrest supports your arm, how the glass cuts
              glare, and how quietly air moves past the mirrors.
            </p>
            <Action style="line" onClick={() => book('consult')}>
              Book a consultation
            </Action>
          </div>
        </div>
      </section>
    </>
  )
}
