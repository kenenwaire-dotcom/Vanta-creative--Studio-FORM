import { turntable } from './turntable'
import { media } from './media'
import React, { useId } from 'react'
import { groups, type CarConfig, type GroupKey } from './data'

const paintTables: (string[] | null)[] = [
  null,
  ['0 .58 .83 .96 1', '0 .58 .82 .95 1', '0 .56 .8 .91 1'],
  ['0 .072 .16 .33 .83', '0 .074 .165 .34 .84', '0 .08 .18 .355 .85'],
  ['0 .065 .13 .29 .83', '0 .12 .23 .42 .89', '0 .19 .34 .55 .99'],
  ['0 .64 .93 1 1', '0 .14 .27 .46 .89', '0 .009 .035 .14 .68'],
]

const seats: (string[] | null)[] = [
  null,
  Array<string>(3).fill('0 .07 .18 .33 .65'),
  ['0 .52 .86 .97 1', '0 .49 .83 .95 1', '0 .43 .75 .89 1'],
]

const finishes: (string[] | null)[] = [
  null,
  ['0 .18 .31 .52 .78', '0 .11 .2 .31 .55', '0 .07 .11 .2 .35'],
  Array<string>(3).fill('0 .08 .2 .36 .62'),
]

export const angles = ['Side', 'Front', 'Rear', 'Interior'] as const

export interface VehicleProps {
  config: CarConfig
  view?: number
  frame?: number
  headlights?: boolean
  sweep?: boolean
}

export function Vehicle({
  config: c,
  view = 0,
  frame,
  headlights = false,
  sweep = false,
}: VehicleProps) {
  const uid = useId().replace(/[^a-z0-9]/gi, '')
  const inside = view === 3
  const [width, height] = inside ? [1672, 941] : [1254, 418]
  const index =
    frame === undefined || inside
      ? -1
      : frame === -1
        ? 9
        : Math.min(frame, 16 - frame)
  const shot = index >= 0 ? turntable[index] : undefined
  const baseName = shot ? shot.name : ['profile', 'front', 'back', 'cabin'][view]
  const href = media(baseName)
  const description: Exclude<GroupKey, 'packs'>[] = inside
    ? ['cabin', 'trim']
    : view === 0
      ? ['paint', 'wheel']
      : ['paint']

  function maskedLayer(
    maskName: string,
    values: string[] | null,
    suffix: string,
  ) {
    if (!values) return null
    const id = uid + suffix
    return (
      <g>
        <defs>
          <mask
            id={id}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={width}
            height={height}
            style={{ maskType: 'luminance' }}
          >
            <image crossOrigin="anonymous"
              href={media(maskName)}
              width={width}
              height={height}
              preserveAspectRatio="none"
            />
          </mask>
          <filter
            id={id + 'tone'}
            colorInterpolationFilters="sRGB"
            x="0"
            y="0"
            width="100%"
            height="100%"
          >
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues={values[0]} />
              <feFuncG type="table" tableValues={values[1]} />
              <feFuncB type="table" tableValues={values[2]} />
            </feComponentTransfer>
          </filter>
        </defs>
        <g mask={'url(#' + id + ')'}>
          <image crossOrigin="anonymous"
            key={baseName + values.join('')}
            className={sweep ? 'finish-sweep' : ''}
            href={href}
            width={width}
            height={height}
            preserveAspectRatio="none"
            filter={'url(#' + id + 'tone)'}
          />
        </g>
      </g>
    )
  }

  return (
    <svg
      className={'car ' + (inside ? 'inside' : 'outside')}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={
        (shot
          ? frame === -1
            ? 'Cabin doors open'
            : (frame ?? 0) * 22.5 + ' deg angle'
          : angles[view]) +
        ', ' +
        description.map((k) => groups[k].items[c[k]].name).join(', ')
      }
      style={
        !inside && shot
          ? {
              filter: headlights
                ? 'brightness(1.03) contrast(1.02)'
                : 'brightness(0.95)',
            }
          : undefined
      }
    >
      <g
        transform={
          (frame ?? 0) > 8 ? 'translate(1254 0) scale(-1 1)' : undefined
        }
      >
        <image crossOrigin="anonymous"
          href={href}
          width={width}
          height={height}
          preserveAspectRatio="none"
        />
        {inside ? (
          <>
            {maskedLayer('cabin-leather-mask', seats[c.cabin], 'leather')}
            {maskedLayer('cabin-trim-mask', finishes[c.trim], 'trim')}
          </>
        ) : (
          maskedLayer(baseName + '-mask', paintTables[c.paint], 'paint')
        )}
        {index === 9 && (
          <>
            {maskedLayer('entry-leather-mask', seats[c.cabin], 'open')}
            {maskedLayer('entry-trim-mask', finishes[c.trim], 'fascia')}
          </>
        )}
        {!inside &&
          c.wheel > 0 &&
          (shot
            ? shot.wheels || []
            : view === 0
              ? turntable[4].wheels || []
              : []
          ).map(([x, y, rx, ry]) => (
            <image crossOrigin="anonymous"
              key={x}
              href={media('wheel' + c.wheel)}
              x={x - rx}
              y={y - ry}
              width={rx * 2}
              height={ry * 2}
              preserveAspectRatio="none"
              style={{
                clipPath: 'ellipse(50% 50% at center)',
                transformBox: 'fill-box',
              }}
            />
          ))}
      </g>
    </svg>
  )
}
