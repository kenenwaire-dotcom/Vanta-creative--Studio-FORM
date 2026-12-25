import React, { useEffect, useRef, useState } from 'react'
import { Photo } from './ui'

let audio: AudioContext | null = null

function playTone() {
  if (!window.AudioContext) return
  audio?.close()
  audio = new AudioContext()
  const t = audio.currentTime
  ;[55, 82.41, 110, 164.81, 329.63, 659.26].forEach((f, i) => {
    if (!audio) return
    const source = audio.createOscillator(),
      gain = audio.createGain(),
      delay = i * 0.16
    source.frequency.setValueAtTime(f * 0.94, t + delay)
    source.frequency.exponentialRampToValueAtTime(f, t + delay + 1)
    gain.gain.setValueAtTime(0, t + delay)
    gain.gain.linearRampToValueAtTime(0.065 / (1 + i * 0.4), t + delay + 0.6)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.9)
    source.connect(gain).connect(audio.destination)
    source.start(t + delay)
    source.stop(t + 4)
  })
}

export function stopTone() {
  if (audio) {
    audio.close()
    audio = null
  }
}

export function Sound({ replay }: { replay: () => void }) {
  const [on, set] = useState(false)
  useEffect(() => () => stopTone(), [])
  return (
    <button
      type="button"
      className="sound"
      aria-label={on ? 'Mute sound' : 'Replay intro with sound'}
      title={on ? 'Mute sound' : 'Replay intro with sound'}
      aria-pressed={on}
      onClick={() => {
        if (on) stopTone()
        else {
          playTone()
          replay()
        }
        set(!on)
      }}
    >
      <svg
        viewBox="0 0 24 24"
        width="21"
        height="21"
        stroke="currentColor"
        strokeWidth="1.45"
        fill="none"
      >
        <path d="M3 15V9H7L13 4V20L7 15Z" />
        <path
          d={
            on ? 'M16 8Q19 12 16 16M19 5Q25 12 19 19' : 'M16 9L22 15M16 15L22 9'
          }
        />
      </svg>
    </button>
  )
}

export function Beams() {
  return (
    <svg viewBox="0 0 1672 941" className="beams" aria-hidden="true">
      <g stroke="white" strokeWidth="5" strokeLinecap="round" fill="none">
        <path pathLength="1" d="M519 560 Q615 557 759 539" />
        <path pathLength="1" d="M269 559 L226 547" />
      </g>
    </svg>
  )
}

export function MenuPicture({ photo }: { photo: string }) {
  return (
    <div className="menu-picture">
      <Photo key={photo} name={photo} eager />
    </div>
  )
}

export function AnimatedPrice({
  value,
  format,
}: {
  value: number
  format: (n: number) => string
}) {
  const val = useRef(value),
    [display, set] = useState(value)
  useEffect(() => {
    const start = val.current
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      set(value)
      val.current = value
      return
    }
    const time = performance.now()
    let frame = 0
    function draw(t: number) {
      const p = Math.max(0, Math.min(1, (t - time) / 350))
      val.current = Math.round(start + (value - start) * (1 - (1 - p) ** 3))
      set(val.current)
      if (p < 1) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return (
    <>
      <span aria-hidden="true">
        {format(
          matchMedia('(prefers-reduced-motion: reduce)').matches
            ? value
            : display,
        )}
      </span>
    </>
  )
}

export function Nav({
  active,
  children,
}: {
  active?: string
  children: React.ReactNode
}) {
  const ref = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    function align() {
      if (!root) return
      const link = root.querySelector<HTMLElement>('[aria-current]')
      root.style.setProperty('--w', (link?.offsetWidth || 0) + 'px')
      if (link) root.style.setProperty('--x', link.offsetLeft + 'px')
    }
    const observer = new ResizeObserver(align)
    observer.observe(root)
    align()
    return () => observer.disconnect()
  }, [active])
  return (
    <nav aria-label="Primary sections" ref={ref}>
      {children}
    </nav>
  )
}
