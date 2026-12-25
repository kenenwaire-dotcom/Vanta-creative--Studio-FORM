import React, { useState, useEffect, useRef } from 'react'
import { DisplayCar } from './Showroom'
import { initial, models } from './data'
import { Photo, Icon } from './ui'

const clamp = (n: number) => Math.min(1, Math.max(0, n))

function useTrack(
  ref: React.RefObject<HTMLDivElement | null>,
  onProgress: (t: number) => void,
) {
  useEffect(() => {
    const reduced = matchMedia(
      '(prefers-reduced-motion: reduce), (max-height:480px)',
    )
    const node = ref.current
    if (!node) return
    let frame = 0
    function update() {
      if (!node) return
      const { top, height } = node.getBoundingClientRect()
      const stage = node.firstElementChild as HTMLElement | null
      if (!stage) return
      const range = height - stage.offsetHeight
      const offset = parseFloat(getComputedStyle(stage).top) || 0
      const t = reduced.matches || range < 1 ? 1 : clamp((offset - top) / range)
      onProgress(t)
    }
    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    const resize = new ResizeObserver(schedule)
    resize.observe(node)
    document.addEventListener('scroll', schedule, { passive: true })
    reduced.addEventListener('change', schedule)
    update()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      document.removeEventListener('scroll', schedule)
      reduced.removeEventListener('change', schedule)
    }
  }, [])
}

export function Proportions() {
  const ref = useRef<HTMLDivElement | null>(null),
    [frame, set] = useState(0)
  useTrack(ref, (p) => {
    set(Math.round(clamp(p / 0.68) * 4))
    const style = ref.current?.style
    if (!style) return
    style.setProperty('--zoom', String(0.81 + 0.19 * clamp(p / 0.78)))
    style.setProperty('--wash', String(clamp(p * 1.65)))
    style.setProperty('--ink-foot', p > 0.285 ? '#111' : '#fff')
    style.setProperty('--draw', String(clamp((p - 0.68) / 0.24)))
  })
  return (
    <div ref={ref} className="proportions">
      <div className="sheet-stage">
        <div className="blueprint">
          <div className="big-type" aria-hidden="true">
            FORM
          </div>
          <DisplayCar frame={frame} c={initial} />
          <svg
            className="measure"
            viewBox="0 0 1254 500"
            role="img"
            aria-label="Overall length 196.9 inches, axle wheelbase 119.3 inches, roof height 54.3 inches"
          >
            <g stroke="currentColor" fill="none" strokeWidth="1.4">
              <path d="M110 265V452M1155 265V452M110 439H1155M359 262V387M997 262V387M359 380H997M706 51H1211M1199 51V350H1065" />
            </g>
            {[
              [110, 439],
              [1155, 439],
              [359, 380],
              [997, 380],
              [1199, 350],
              [1199, 51],
            ].map(([x, y]) => (
              <circle
                key={x + '-' + y}
                cx={x}
                cy={y}
                r="5"
                fill="var(--accent)"
              />
            ))}
            <text x="630" y="475">
              196.9 in
            </text>
            <text x="678" y="415">
              119.3 in
            </text>
            <text x="1227" y="200" transform="rotate(-90 1227 200)">
              54.3 in
            </text>
          </svg>
        </div>
        <div className="stage-foot">
          <a href="#specifications">
            Full specs <Icon name="up" size={16} />
          </a>
        </div>
      </div>
    </div>
  )
}

const gallery: [string, string, string][] = [
  [
    'overfly',
    'Panoramic roof',
    'Overhead view showing the full-length glass roof framed by silver rails.',
  ],
  [
    'nightface',
    'Front lighting',
    'Slim daytime running lights following the front fender line.',
  ],
  [
    'driver',
    'Driver view',
    'Low dashboard keeping the road ahead clear from the driver seat.',
  ],
]

export function Scenes() {
  const node = useRef<HTMLDivElement | null>(null),
    [index, select] = useState(0),
    [night, darken] = useState(false)
  const reduced = () =>
    matchMedia('(prefers-reduced-motion: reduce), (max-height:480px)').matches
  useTrack(node, (p) => {
    if (reduced() || !node.current) return
    const progress = clamp((p - 0.08) / 0.84) * 2
    const smoothed =
      Math.floor(progress) + clamp(((progress % 1) - 0.16) / 0.68)
    node.current.style.setProperty('--pan', smoothed * -100 + '%')
    select(Math.round(smoothed))
  })
  function go(i: number) {
    if (!node.current) return
    if (reduced()) {
      node.current.style.setProperty('--pan', i * -100 + '%')
      select(i)
      return
    }
    const track = node.current,
      stage = track.firstElementChild as HTMLElement | null
    if (!stage) return
    window.scrollTo({
      top:
        track.getBoundingClientRect().top +
        scrollY -
        parseFloat(getComputedStyle(stage).top) +
        (track.offsetHeight - stage.offsetHeight) * (0.08 + i * 0.42),
      behavior: 'smooth',
    })
  }
  return (
    <div className={'scenes ' + (night ? 'night' : '')} ref={node}>
      <div className="sheet-stage">
        <div className="pan">
          {gallery.map(([name, , alt]) => (
            <div key={name}>
              <Photo name={name} alt={alt} />
            </div>
          ))}
        </div>
        <button
          className="change-light"
          aria-pressed={night}
          onClick={() => darken(!night)}
        >
          {night ? 'Daylight' : 'Night view'}{' '}
          <Icon name="plus" rotate={night ? 45 : 0} size={16} />
        </button>
        <div className="scene-copy">
          <h3 key={index}>{gallery[index][1]}</h3>
          <div>
            {gallery.map(([, title], i) => (
              <button
                key={i}
                aria-pressed={index === i}
                aria-label={'0' + (i + 1) + ' View ' + title}
                onClick={() => go(i)}
              >
                0{i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function Wind() {
  const run = !matchMedia('(prefers-reduced-motion: reduce), (max-height:480px)')
    .matches
  return (
    <section
      className="home-card wind dark"
      style={{ '--rate': '3.87s' } as React.CSSProperties}
    >
      <div className="wind-head">
        <div>
          <h2>Built for airflow.</h2>
        </div>
        <p>
          Air flows smoothly over the windshield and tapers along the rear,
          reducing drag across the roof and underbody.
        </p>
      </div>
      <div className={'stream ' + (run ? 'running' : '')}>
        <DisplayCar c={initial} frame={4} />
        <svg viewBox="0 0 1254 418" aria-hidden="true">
          {Array.from({ length: 13 }, (_, i) => {
            const y = 176 - i * 15,
              gap = i * 9
            const d = `M-250 ${y + 22}H-60C110 ${y + 22} 106 ${124 - gap} 351 ${118 - gap}C468 ${118 - gap} 531 ${27 - gap * 1.22} 713 ${27 - gap * 1.22}C978 ${27 - gap * 1.22} 1002 ${y - 25} 1354 ${y - 25}h240`
            return <Flow d={d} i={i} key={i} />
          })}
          {[0, 1, 2, 3, 4].map((i) => (
            <Flow
              d={`M-180 ${240 + i * 23}C122 ${240 + i * 23} 52 ${361 + i * 7} 315 ${361 + i * 7}H1000Q1113 ${361 + i * 7} 1354 ${260 + i * 23}H1600`}
              i={i + 3}
              key={i}
            />
          ))}
        </svg>
      </div>
    </section>
  )
}

function Flow({ d, i }: { d: string; i: number }) {
  return (
    <g fill="none">
      <path d={d} stroke="#ffffff35" strokeWidth=".9" />
      <path
        d={d}
        className="air"
        stroke={i === 1 || i === 4 ? '#ff7334' : '#fff'}
        strokeWidth={i === 1 ? 2 : 1.3}
        strokeDasharray="65 210 12 115"
        style={{ animationDelay: i * -0.831 + 's' }}
      />
    </g>
  )
}

export function Sprint() {
  const [now, set] = useState(0),
    [running, go] = useState(false),
    duration = models[2].time
  const reset = () => {
    set(0)
    go(true)
  }
  useEffect(() => {
    if (!running) return
    const start = performance.now()
    let timer = 0
    function tick(t: number) {
      const elapsed = Math.min(duration, Math.max(0, (t - start) / 1000))
      set(elapsed)
      if (elapsed < duration) timer = requestAnimationFrame(tick)
      else go(false)
    }
    const pause = () => go(false)
    window.addEventListener('blur', pause)
    timer = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(timer)
      window.removeEventListener('blur', pause)
    }
  }, [running])
  const progress = now / duration
  return (
    <div
      className="sprint"
      style={{ '--progress': progress } as React.CSSProperties}
    >
      <div className="launch-label">
        <span>0–60 mph test</span>
        <strong>
          {Math.round(60 * progress * (1.15 - 0.15 * progress))} mph
        </strong>
      </div>
      <div className="timing">
        <span>{now.toFixed(2)} s</span>
        <div>
          <i />
        </div>
        <small>
          {running
            ? Math.round(940 * clamp(progress * 2)) +
              ' hp · ' +
              Math.round(48 - 8 * clamp(progress * 2)) +
              '% front / ' +
              Math.round(52 + 8 * clamp(progress * 2)) +
              '% rear'
            : progress === 1
              ? '60 mph reached'
              : '01 RS · Launch mode'}
        </small>
      </div>
      <button
        onPointerDown={(e) => {
          if (e.button === 0) {
            e.currentTarget.setPointerCapture(e.pointerId)
            reset()
          }
        }}
        onPointerUp={() => go(false)}
        onPointerCancel={() => go(false)}
        onBlur={() => go(false)}
        onKeyDown={(e) => {
          if (e.key === ' ' && !e.repeat) {
            e.preventDefault()
            reset()
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ') {
            e.preventDefault()
            go(false)
          }
        }}
        onClick={(e) => {
          if (e.detail === 0) reset()
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {running
          ? 'Launching'
          : progress === 1
            ? 'Hold to run again'
            : 'Press and hold'}
      </button>
      <span className="sr-price" role="status">
        {progress === 1 ? 'Reached 60 mph in 2.4 seconds' : ''}
      </span>
    </div>
  )
}

const layers: [string, string][] = [
  [
    'Top cover',
    'A sealed upper cover protects the battery from water and bolts straight into the floor structure.',
  ],
  [
    'Battery cells',
    'Matched battery modules hold 112 kWh of usable energy low between the front and rear axles.',
  ],
  [
    'Cooling plate',
    'Dedicated liquid channels draw excess heat out of the cells during fast charging.',
  ],
  [
    'Underbody shield',
    'A heavy-gauge aluminum plate protects the battery and keeps airflow smooth underneath.',
  ],
]

export function Battery() {
  const [open, expand] = useState(false),
    [active, pick] = useState(1)
  return (
    <div className="battery reveal">
      <svg
        viewBox="0 0 600 510"
        role="img"
        aria-label="Exploded view of the four FORM 01 battery pack layers"
      >
        <defs>
          <linearGradient id="metal" x2="1" y2=".7">
            <stop stopColor="#81868a" />
            <stop offset=".44" stopColor="#373b3f" />
            <stop offset=".8" stopColor="#666b70" />
            <stop offset="1" stopColor="#24272a" />
          </linearGradient>
          <pattern
            id="cells"
            patternUnits="userSpaceOnUse"
            width="10"
            height="46"
          >
            <rect width="9" height="45" fill="#aeb1b2" />
            <path d="M0 2H10M0 42H10" stroke="#737373" />
            <circle cx="4" cy="6" r="1.8" fill="#444" />
          </pattern>
        </defs>
        {[3, 2, 1, 0].map((i) => (
          <g
            key={i}
            className="layer"
            style={{
              transform: 'translateY(' + (i - 1.5) * (open ? 96 : 21) + 'px)',
              opacity: open && active !== i ? 0.62 : 1,
            }}
          >
            <g transform="translate(36 234) matrix(.89 -.23 .63 .39 0 0)">
              {[15, 10, 5, 0].map((z) => (
                <rect
                  key={z}
                  x="0"
                  y="0"
                  width="430"
                  height="225"
                  rx="16"
                  transform={'translate(' + -z + ' ' + z + ')'}
                  fill={z ? '#222429' : 'url(#metal)'}
                  stroke={
                    z ? '#424548' : open && active === i ? '#ff671f' : '#bbc0c3'
                  }
                  strokeWidth={z ? 1 : 3}
                />
              ))}
              {i === 1 ? (
                Array.from({ length: 20 }, (_, n) => (
                  <rect
                    key={n}
                    x={17 + (n % 5) * 80}
                    y={12 + Math.floor(n / 5) * 50}
                    width="76"
                    height="46"
                    fill="url(#cells)"
                    stroke="#222"
                    strokeWidth="3"
                  />
                ))
              ) : i === 2 ? (
                <path
                  d="M0 18H399V42H32V66H399V90H32V114H399V138H32V162H399V186H32V210H430"
                  stroke="#ff641e"
                  strokeWidth="7"
                  strokeLinejoin="round"
                  fill="none"
                />
              ) : (
                Array.from({ length: 12 }, (_, n) => (
                  <rect
                    key={n}
                    x={30 + n * 33}
                    y="10"
                    width="13"
                    height="206"
                    rx="6"
                    fill="#282a2c"
                    stroke="#999"
                    strokeWidth="1.5"
                  />
                ))
              )}
            </g>
          </g>
        ))}
      </svg>
      <div>
        <h3>Four protective layers.</h3>
        <button
          className="action line"
          aria-expanded={open}
          onClick={() => expand(!open)}
        >
          {open ? 'Close view' : 'Explore layers'}{' '}
          <Icon name="plus" rotate={open ? 45 : 0} />
        </button>
        {open ? (
          <>
            <div className="layer-tabs">
              {layers.map(([title], i) => (
                <button
                  aria-pressed={i === active}
                  key={title}
                  onClick={() => pick(i)}
                >
                  {title}
                </button>
              ))}
            </div>
            <p key={active}>{layers[active][1]}</p>
          </>
        ) : (
          <p>
            Mounted beneath the cabin floor, one sealed pack combines the
            battery cells, cooling system, and impact protection. Open the view
            to explore each layer.
          </p>
        )}
      </div>
    </div>
  )
}

export function ChargePreview({
  soc,
  charge,
}: {
  soc: number
  charge: React.Dispatch<React.SetStateAction<number>>
}) {
  const [running, go] = useState(false)
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => charge((v) => Math.min(v + 1, 80)), 88)
    return () => clearInterval(timer)
  }, [running])
  useEffect(() => {
    if (soc >= 80) go(false)
  }, [soc])
  const mins = Math.ceil(
    18 * ((Math.max(10, Math.min(80, soc)) - 10) / 70) ** 1.22,
  )
  return (
    <div className="charging-preview">
      <div className="charge-bar">
        {Array.from({ length: 40 }, (_, i) => (
          <i key={i} style={{ opacity: i * 2.5 < soc ? 1 : 0.13 }} />
        ))}
      </div>
      <button
        onClick={() => {
          if (!running) charge(10)
          go(!running)
        }}
      >
        {running ? 'Stop preview' : 'Preview 10–80% charge'}
      </button>
      <small>{running || soc === 80 ? mins + ' min · 350 kW' : ''}</small>
    </div>
  )
}
