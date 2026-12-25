import React, { useState, useRef } from 'react'
import { Action, Photo } from './ui'
import { models, NGN, total, type CarConfig } from './data'
import { Summary, type BookingType } from './Studio'
import { Vehicle } from './Vehicle'

function day(offset: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}

interface LocationInfo {
  id: string
  label: string
  subtitle: string
  address?: string
  hours?: string
  detail: string
}

const locations: LocationInfo[] = [
  {
    id: 'Video call',
    label: 'Video call',
    subtitle: 'Remote · 45 min',
    detail:
      'Live screen-share walk-through of your build, paint and interior samples under studio light, and delivery timing.',
  },
  {
    id: 'New York',
    label: 'New York',
    subtitle: 'SoHo Showroom',
    address: '142 Greene Street, New York, NY 10012',
    hours: 'Mon – Sat · 10:00 AM – 7:00 PM',
    detail:
      'Full paint panels, leather and wood trim library, and a FORM 01 S on the floor.',
  },
  {
    id: 'Los Angeles',
    label: 'Los Angeles',
    subtitle: 'West Hollywood',
    address: '8440 Melrose Place, Los Angeles, CA 90069',
    hours: 'Mon – Sun · 10:00 AM – 7:00 PM',
    detail:
      'Natural daylight courtyard viewing for exterior paints, wheels, and cabin materials.',
  },
  {
    id: 'Miami',
    label: 'Miami',
    subtitle: 'Design District',
    address: '151 NE 41st Street, Miami, FL 33137',
    hours: 'Tue – Sun · 11:00 AM – 7:00 PM',
    detail:
      'Private lounge consultation with full sample boards and home charging guidance.',
  },
]

const topics = [
  'Colors & interior',
  'Performance & range',
  'Review my build',
  'Delivery & pickup',
]

const timeSlots = ['09:30 AM', '11:30 AM', '2:30 PM', '4:30 PM']

interface ConsultationForm {
  model: number
  location: string
  topic: string
  date: string
  time: string
  name: string
  email: string
  notes: string
}

export interface ConsultationProps {
  config: CarConfig
  book: (type: BookingType, model?: number) => void
}

export function Consultation({ config, book }: ConsultationProps) {
  const [reference, setReference] = useState(
    () =>
      'F01-' +
      crypto
        .getRandomValues(new Uint32Array(1))[0]
        .toString(16)
        .toUpperCase()
        .padStart(8, '0'),
  )
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<ConsultationForm>({
    model: config.model,
    location: 'Video call',
    topic: 'Colors & interior',
    date: day(1),
    time: '09:30 AM',
    name: '',
    email: '',
    notes: '',
  })

  const bookingRef = useRef<HTMLElement | null>(null)
  const confirmHeadingRef = useRef<HTMLHeadingElement | null>(null)

  const previewConfig: CarConfig = { ...config, model: form.model }
  const modelName = 'FORM ' + models[form.model].name
  const formattedDate = new Date(form.date + 'T12:00:00').toLocaleDateString(
    'en-US',
    {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    },
  )

  function selectLocation(loc: string, scroll = false) {
    setForm((prev) => ({ ...prev, location: loc }))
    if (submitted) setSubmitted(false)
    if (scroll) {
      bookingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitted(true)
    requestAnimationFrame(() => {
      bookingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      confirmHeadingRef.current?.focus({ preventScroll: true })
    })
  }

  function resetBooking() {
    setReference(
      'F01-' +
        crypto
          .getRandomValues(new Uint32Array(1))[0]
          .toString(16)
          .toUpperCase()
          .padStart(8, '0'),
    )
    setSubmitted(false)
  }

  return (
    <div className="card-stack consult-page">
      <section className="home-card dark consult-hero">
        <div className="consult-hero-copy">
          <h1>Book a consultation.</h1>
          <p>
            Spend 45 minutes one-on-one with a FORM product specialist. Compare
            paint and interior samples, walk through your custom build, or talk
            over charging and delivery—by video call or in person.
          </p>
          <div className="consult-meta">
            <span>45 minutes</span>
            <span aria-hidden="true">·</span>
            <span>Video call or showroom</span>
            <span aria-hidden="true">·</span>
            <span>Complimentary</span>
          </div>
          <div className="duo">
            <Action
              style="white"
              onClick={() =>
                bookingRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                })
              }
            >
              Choose a time
            </Action>
            <Action href="#configure" style="line">
              Edit your build
            </Action>
          </div>
        </div>
        <div className="consult-hero-media">
          <Photo
            eager
            name="materials"
            alt="FORM 01 paint, leather, and wood interior trim samples"
          />
        </div>
      </section>

      <section
        id="consult-booking"
        ref={bookingRef}
        className="home-card pad light consult-card"
      >
        <div className="consult-grid">
          <div className="consult-main">
            {submitted ? (
              <div className="consult-confirm">
                <span className="consult-ref">Reference · {reference}</span>
                <h2 ref={confirmHeadingRef} tabIndex={-1}>
                  Consultation preview confirmed.
                </h2>
                <p>
                  Your sample session is ready below. No live appointment was
                  scheduled and no confirmation email was sent by this demo.
                </p>
                <dl className="consult-receipt">
                  <div>
                    <dt>Model</dt>
                    <dd>{modelName}</dd>
                  </div>
                  <div>
                    <dt>Topic</dt>
                    <dd>{form.topic}</dd>
                  </div>
                  <div>
                    <dt>Location</dt>
                    <dd>{form.location}</dd>
                  </div>
                  <div>
                    <dt>Date &amp; time</dt>
                    <dd>
                      {formattedDate} · {form.time} ET
                    </dd>
                  </div>
                  <div>
                    <dt>Guest</dt>
                    <dd>{form.name}</dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>{form.email}</dd>
                  </div>
                  {form.notes.trim() && (
                    <div>
                      <dt>Notes</dt>
                      <dd>{form.notes.trim()}</dd>
                    </div>
                  )}
                </dl>
                <div className="duo">
                  <Action href="#configure">Back to Build &amp; Price</Action>
                  <Action href="#overview" style="line">
                    Return to overview
                  </Action>
                  <button
                    type="button"
                    className="consult-text-btn"
                    onClick={resetBooking}
                  >
                    Schedule another
                  </button>
                </div>
              </div>
            ) : (
              <form className="consult-form" onSubmit={handleSubmit}>
                <div className="consult-form-head">
                  <h2>Schedule your session</h2>
                  <p className="note">
                    Enter any sample details for this preview. Nothing typed
                    here leaves your browser.
                  </p>
                </div>

                <fieldset className="consult-fieldset">
                  <legend>Where would you like to meet?</legend>
                  <div className="consult-choice-grid">
                    {locations.map((loc) => (
                      <button
                        key={loc.id}
                        type="button"
                        className="consult-choice"
                        aria-pressed={form.location === loc.id}
                        onClick={() => selectLocation(loc.id)}
                      >
                        <strong>{loc.label}</strong>
                        <span>{loc.subtitle}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="consult-row">
                  <label>
                    Model
                    <select
                      value={form.model}
                      onChange={(e) =>
                        setForm({ ...form, model: Number(e.target.value) })
                      }
                    >
                      {models.map((m, i) => (
                        <option key={m.name} value={i}>
                          FORM {m.name} · {NGN(m.price)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Topic
                    <select
                      value={form.topic}
                      onChange={(e) =>
                        setForm({ ...form, topic: e.target.value })
                      }
                    >
                      {topics.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="consult-schedule">
                  <label>
                    Preferred date
                    <input
                      type="date"
                      required
                      min={day(1)}
                      max={day(90)}
                      value={form.date}
                      onChange={(e) =>
                        setForm({ ...form, date: e.target.value })
                      }
                    />
                  </label>

                  <fieldset className="consult-fieldset consult-time-group">
                    <legend>Time (Eastern Time)</legend>
                    <div className="consult-slots">
                      {timeSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          className="consult-slot"
                          aria-pressed={form.time === slot}
                          onClick={() => setForm({ ...form, time: slot })}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </div>

                <div className="consult-row">
                  <label>
                    Your name
                    <input
                      required
                      autoComplete="off"
                      pattern=".*\S.*"
                      maxLength={80}
                      placeholder="Alex Morgan"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Email address
                    <input
                      type="email"
                      required
                      autoComplete="off"
                      placeholder="alex@example.com"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                    />
                  </label>
                </div>

                <label>
                  Questions or notes (optional)
                  <input
                    autoComplete="off"
                    maxLength={200}
                    placeholder="Paint comparison, home charging, trade-in, or delivery timing"
                    value={form.notes}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                  />
                </label>

                <label className="accept">
                  <input type="checkbox" required />I understand this is a
                  preview. No live appointment will be scheduled.
                </label>

                <div className="consult-submit">
                  <Action type="submit">Confirm consultation</Action>
                </div>
              </form>
            )}
          </div>

          <aside className="consult-aside" aria-label="Session and build preview">
            <div className="consult-aside-head">
              <div>
                <h3>{modelName}</h3>
                <p>
                  {form.location} · {formattedDate} · {form.time} ET
                </p>
              </div>
              <strong>{NGN(total(previewConfig))}</strong>
            </div>

            <div className="consult-aside-car">
              <Vehicle config={previewConfig} />
            </div>

            <div className="consult-aside-details">
              <Summary config={previewConfig} />
            </div>

            <div className="consult-aside-links">
              <a href="#configure">Edit your build</a>
              <button
                type="button"
                onClick={() => book('drive', form.model)}
              >
                Book a test drive instead
              </button>
            </div>
          </aside>
        </div>
      </section>

      <section className="home-card pad light consult-locations">
        <div className="chapter">
          <div>
            <h2>Showrooms &amp; online sessions.</h2>
          </div>
          <p>
            Every showroom carries full-size paint panels, leather and wood trim
            samples, and a dedicated space to review your FORM 01 at your own
            pace.
          </p>
        </div>

        <div className="consult-loc-grid">
          {locations
            .filter((loc) => loc.address)
            .map((loc) => (
              <article key={loc.id} className="consult-loc-item">
                <div className="consult-loc-head">
                  <h3>{loc.label}</h3>
                  <span>{loc.subtitle}</span>
                </div>
                <p className="consult-loc-detail">{loc.detail}</p>
                <dl className="consult-loc-meta">
                  <div>
                    <dt>Address</dt>
                    <dd>{loc.address}</dd>
                  </div>
                  <div>
                    <dt>Hours</dt>
                    <dd>{loc.hours}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  className="consult-loc-select"
                  onClick={() => selectLocation(loc.id, true)}
                >
                  {form.location === loc.id
                    ? 'Selected for your session'
                    : 'Choose ' + loc.label}
                </button>
              </article>
            ))}
        </div>
      </section>
    </div>
  )
}
