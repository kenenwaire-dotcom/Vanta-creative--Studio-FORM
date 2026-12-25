import React, { useState } from 'react'

interface TorqueMode {
  name: string
  wheels: [number, number, number, number]
  text: string
}

const modes: TorqueMode[] = [
  {
    name: 'Highway',
    wheels: [0, 0, 50, 50],
    text: 'At steady highway speed, the rear motors share power evenly while the front motor disconnects to save energy.',
  },
  {
    name: 'Full acceleration',
    wheels: [20, 20, 30, 30],
    text: 'Under hard acceleration, the front motor engages right away while the rear motors deliver extra power as weight shifts back.',
  },
  {
    name: 'Left turn',
    wheels: [15, 15, 25, 45],
    text: 'Entering a left turn, more power goes to the outside rear wheel to help the car turn smoothly through the corner.',
  },
]

export function Vectoring() {
  const [index, set] = useState(2)
  const { text, wheels } = modes[index]
  return (
    <div className="vector reveal">
      <div>
        <h3>Torque distribution</h3>
        <div className="selector">
          {modes.map((m, i) => (
            <button key={i} aria-pressed={index === i} onClick={() => set(i)}>
              {m.name}
            </button>
          ))}
        </div>
        <p key={index} aria-live="polite">
          {text}
        </p>
      </div>
      <figure>
        <svg
          viewBox="0 0 540 286"
          role="img"
          aria-label={
            'Wheel torque split percentage: front left, front right, rear left, rear right. ' +
            wheels.join(', ')
          }
        >
          <g fill="none" stroke="#939393">
            {[1, -1].map((sign) => (
              <g
                key={sign}
                transform={'translate(0,143) scale(1,' + sign + ')'}
              >
                <path d="M53 0Q54 59 81 69T170 79L334 77Q429 86 466 71Q487 51 487 0M72 23L85 55L113 66M470 66L474 14M193 70L182 84L185 92L200 71" />
                <path
                  d="M88 62L176 60Q200 51 219 52L336 52Q375 57 404 66M231 52Q198 30 204 0M149 0Q148 36 176 60L384 60Q424 58 428 0M344 51Q361 39 358 0M142 0V56M402 0V55"
                  opacity=".45"
                />
              </g>
            ))}
            <rect
              x="208"
              y="102"
              width="142"
              height="82"
              rx="6"
              stroke="#555"
            />
            {Array.from({ length: 10 }, (_, i) => (
              <path
                key={i}
                d={'M' + (220 + i * 13) + ' 108v70'}
                stroke="#404041"
              />
            ))}
            <rect x="124" y="128" width="36" height="30" fill="#292929" />
            <rect x="382" y="111" width="38" height="28" fill="#292929" />
            <rect x="382" y="147" width="38" height="28" fill="#292929" />
          </g>
          {wheels.map((percent, i) => {
            const x = i < 2 ? 142 : 402,
              y = i % 2 ? 209 : 77
            return (
              <g key={i} transform={'translate(' + x + ',' + y + ')'}>
                <rect
                  x="-31"
                  y="-12"
                  width="62"
                  height="24"
                  rx="6"
                  stroke="#aaa"
                  fill="#141415"
                />
                <rect
                  className="power"
                  x="-26"
                  y="-7"
                  rx="2"
                  height="14"
                  width={(52 * percent) / 50}
                  fill="var(--accent)"
                />
                <text
                  x="0"
                  y={i % 2 ? 47 : -32}
                  fill="white"
                  textAnchor="middle"
                >
                  {percent}%
                </text>
              </g>
            )
          })}
          <path stroke="#fff" d="M36 143H6l8-8M6 143l8 8" fill="none" />
        </svg>
        <figcaption>Power balance per wheel</figcaption>
      </figure>
    </div>
  )
}
