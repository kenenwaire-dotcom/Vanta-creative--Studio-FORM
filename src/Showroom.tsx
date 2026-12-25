import React, { useState, useEffect, useRef } from 'react'
import { Vehicle } from './Vehicle'
import { turntable } from './turntable'
import { media } from './media'
import { Icon, Dialog } from './ui'
import { initial, groups, models, type CarConfig } from './data'

export const presets: [string, string][] = [
  ['Studio', ''],
  ['Showroom', ''],
  ['Courtyard', 'courtyard'],
  ['Sunset', 'sunset'],
]

export function DisplayCar({
  frame,
  c,
  lit = true,
  animate = false,
}: {
  frame: number
  c: CarConfig
  lit?: boolean
  animate?: boolean
}) {
  const shot = turntable[frame < 0 ? 9 : Math.min(frame, 16 - frame)]
  return (
    <div
      className="cutout"
      style={
        { '--shadow': (shot.width / 1254) * 100 + '%' } as React.CSSProperties
      }
    >
      <Vehicle frame={frame} config={c} headlights={lit} sweep={animate} />
    </div>
  )
}

interface DragState {
  x: number
  start: number
}

export function turnHandlers(
  frame: number,
  set: (next: number) => void,
  drag: React.MutableRefObject<DragState | null>,
) {
  function change(d: number) {
    set(((frame < 0 ? 4 : frame) + 16 + d) % 16)
  }
  return {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = { x: e.clientX, start: frame < 0 ? 4 : frame }
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId))
        return
      const step = Math.round(
        (e.clientX - drag.current.x) /
          Math.max(22, e.currentTarget.clientWidth / 22),
      )
      set((((drag.current.start + step) % 16) + 16) % 16)
    },
    onLostPointerCapture: () => {
      drag.current = null
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
        change(e.key === 'ArrowLeft' ? -1 : 1)
      }
    },
    role: 'slider' as const,
    tabIndex: 0,
    'aria-valuemin': 0,
    'aria-valuemax': 337.5,
    'aria-valuenow': (frame < 0 ? 4 : frame) * 22.5,
    'aria-label': 'Rotate car',
  }
}

export interface ToolsProps {
  scene: number
  setScene: (scene: number) => void
  frame: number
  setFrame: (frame: number) => void
  lit: boolean
  setLit: (lit: boolean) => void
  compare: () => void
  inside: boolean
  detail: () => void
}

export function Tools({
  scene,
  setScene,
  frame,
  setFrame,
  lit,
  setLit,
  compare,
  inside,
  detail,
}: ToolsProps) {
  return (
    <div className="tools-bar">
      {!inside && (
        <>
          <label className="scene-select">
            <select
              value={scene}
              aria-label="Background"
              onChange={(e) => setScene(+e.target.value)}
            >
              {presets.map(([name], i) => (
                <option value={i} key={name}>
                  {name}
                </option>
              ))}
            </select>
            <Icon rotate={90} size={13} />
          </label>
          <button
            title="Toggle headlights"
            aria-label="Toggle headlights"
            aria-pressed={lit}
            onClick={() => setLit(!lit)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.5"
            >
              <path d="M12 5C24 5 24 19 12 19Q9 12 12 5ZM8 6L2 9M8 11L2 14M8 16L2 19" />
            </svg>
          </button>
          <button
            title={frame < 0 ? 'Close doors' : 'Open doors'}
            aria-label={frame < 0 ? 'Close doors' : 'Open doors'}
            aria-pressed={frame < 0}
            onClick={() => setFrame(frame < 0 ? 4 : -1)}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M3 19V10L10 4H21V20ZM4 11H21M15 14H19" />
            </svg>
          </button>
        </>
      )}
      <button
        onClick={compare}
        title="Compare colors"
        aria-label="Compare colors"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M12 1V23M9 5H3V19H9M15 5H21V19H15M5 12H9M15 12H19" />
        </svg>
      </button>
      {inside && <button onClick={detail}>Close-up</button>}
    </div>
  )
}

export interface StudioStageProps {
  c: CarConfig
  frame: number
  setFrame: (frame: number) => void
  scene: number
  lit: boolean
  zoom?: boolean
  wheel: boolean
  detail: () => void
}

export function StudioStage({
  c,
  frame,
  setFrame,
  scene,
  lit,
  zoom = false,
  wheel,
  detail,
}: StudioStageProps) {
  const drag = useRef<DragState | null>(null)
  useEffect(() => {
    const images = turntable
      .flatMap(({ name }) => [name, name + '-mask'])
      .map((n) => {
        const i = new Image()
        i.crossOrigin = 'anonymous'
        i.src = media(n)
        return i
      })
    return () => {
      images.length = 0
    }
  }, [])
  return (
    <div
      className={'panorama scene' + scene}
      style={
        {
          '--landscape': presets[scene][1]
            ? 'url(' + media(presets[scene][1]) + ')'
            : 'none',
        } as React.CSSProperties
      }
    >
      <div
        className="orbiter"
        {...(zoom ? {} : turnHandlers(frame, setFrame, drag))}
      >
        <DisplayCar frame={frame} c={c} lit={lit} animate />
      </div>
      {!zoom && (
        <div className="spin-note">
          {wheel ? (
            <button onClick={detail}>
              Wheel close-up <Icon name="plus" size={15} />
            </button>
          ) : frame < 0 ? (
            <button onClick={() => setFrame(4)}>Close doors</button>
          ) : (
            <span>
              <span aria-hidden="true">↔</span> Drag to rotate · {frame * 22.5}°
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export function FinishCompare({
  c,
  saved,
  close,
  inside,
}: {
  c: CarConfig
  saved: CarConfig[]
  close: () => void
  inside: boolean
}) {
  const choices = [initial, ...saved].filter(
    (item) => JSON.stringify(item) !== JSON.stringify(c),
  )
  if (
    !choices.length ||
    !choices.some((item) =>
      inside
        ? item.cabin !== c.cabin || item.trim !== c.trim
        : item.paint !== c.paint || item.wheel !== c.wheel,
    )
  )
    choices.unshift({
      ...c,
      paint: (c.paint + 2) % 5,
      cabin: (c.cabin + 1) % 3,
      wheel: (c.wheel + 1) % 3,
    })
  const [n, select] = useState(0),
    [split, slide] = useState(50),
    [interior, show] = useState(inside)
  const names = (item: CarConfig) =>
    (interior ? (['cabin', 'trim'] as const) : (['paint', 'wheel'] as const))
      .map((k) => groups[k].items[item[k]].name)
      .join(' · ')
  return (
    <Dialog close={close} title="Compare colors" kind="finish-compare">
      <h2>Compare colors</h2>
      <div className="angles">
        {['Exterior', 'Interior'].map((name, i) => (
          <button
            key={i}
            aria-pressed={Boolean(i) === interior}
            onClick={() => show(!!i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div
        className="split-view"
        style={{ '--divider': split + '%' } as React.CSSProperties}
      >
        <Vehicle view={interior ? 3 : 0} config={c} />
        <div>
          <Vehicle view={interior ? 3 : 0} config={choices[n]} />
        </div>
        <span aria-hidden="true">↔</span>
        <input
          aria-label="Split-screen slider"
          type="range"
          min="0"
          max="100"
          value={split}
          onChange={(e) => slide(+e.target.value)}
        />
      </div>
      <div className="versus">
        <label>
          Compare with
          <select value={n} onChange={(e) => select(+e.target.value)}>
            {choices.map((item, i) => (
              <option key={i} value={i}>
                {item === initial
                  ? 'Standard build'
                  : saved.includes(item)
                    ? 'Saved ' + models[item.model].name
                    : 'Alternate color'}{' '}
                · {names(item)}
              </option>
            ))}
          </select>
        </label>
        <div>
          Your build<p>{names(c)}</p>
        </div>
      </div>
    </Dialog>
  )
}

export function Detail({
  wheel,
  c,
  close,
}: {
  wheel: boolean
  c: CarConfig
  close: () => void
}) {
  const [x, point] = useState<[number, number]>([50, 50])
  return (
    <Dialog
      close={close}
      title={wheel ? 'Wheel detail' : 'Interior detail'}
      kind="inspect"
    >
      <h2>
        {wheel
          ? groups.wheel.items[c.wheel].name
          : groups.cabin.items[c.cabin].name}
      </h2>
      <div
        className="lens"
        style={
          { '--x': x[0] + '%', '--y': x[1] + '%' } as React.CSSProperties
        }
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect()
          point([
            ((e.clientX - b.left) * 100) / b.width,
            ((e.clientY - b.top) * 100) / b.height,
          ])
        }}
      >
        {wheel ? (
          <img
            crossOrigin="anonymous"
            src={media('wheel' + c.wheel)}
            alt="Close-up of selected wheel"
          />
        ) : (
          <Vehicle config={c} view={3} />
        )}
      </div>
      {!wheel && (
        <>
          <p>
            {groups.trim.items[c.trim].name} · Move your cursor across the image
            to inspect the materials.
          </p>
          <div className="angles">
            {(
              [
                ['Seat', 20, 54],
                ['Console', 60, 57],
                ['Dashboard', 82, 44],
              ] as [string, number, number][]
            ).map(([text, a, b]) => (
              <button key={text} onClick={() => point([a, b])}>
                {text}
              </button>
            ))}
          </div>
        </>
      )}
    </Dialog>
  )
}
