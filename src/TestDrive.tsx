import React, { useState, useRef } from 'react'
import { Action, Photo } from './ui'
import { models, NGN, type CarConfig } from './data'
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

interface DriveLocation {
  id: string
  label: string
  subtitle: string
  address: string
  hours: string
  route: string
}

const driveLocations: DriveLocation[] = [
  {
    id: 'New York',
    label: 'New York',
    subtitle: 'SoHo Showroom',
    address: '142 Greene Street, New York, NY 10012',
    hours: 'Mon – Sat · 10:00 AM – 6:30 PM',
    route:
      'Starts in SoHo and opens onto the West Side Highway for smooth city traffic, fast merges, and waterfront cruising.',
  },
  {
    id: 'Los Angeles',
    label: 'Los Angeles',
    subtitle: 'West Hollywood',
    address: '8440 Melrose Place, Los Angeles, CA 90069',
    hours: 'Mon – Sun · 10:00 AM – 6:30 PM',
    route:
      'Leaves Melrose Place toward Sunset Boulevard and nearby hillside curves to test steering feel and air suspension.',
  },
  {
    id: 'Miami',
    label: 'Miami',
    subtitle: 'Design District',
    address: '151 NE 41st Street, Miami, FL 33137',
    hours: 'Tue – Sun · 11:00 AM – 6:30 PM',
    route:
      'Crosses the Julia Tuttle Causeway with open highway stretches to experience cabin quietness and instant passing power.',
  },
]

const routePreferences = [
  'City & highway mix',
  'Scenic backroads',
  'Highway acceleration & range',
]

const timeSlots = ['09:30 AM', '11:30 AM', '2:30 PM', '4:30 PM']

interface TestDriveForm {
  model: number
  location: string
  route: string
  date: string
  time: string
  name: string
  email: string
  notes: string
}

export interface TestDriveProps {
  config: CarConfig
  configure: (model: number) => void
}

export function TestDrive({ config, configure }: TestDriveProps) {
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
  const [form, setForm] = useState<TestDriveForm>({
    model: config.model,
    location: 'New York',
    route: 'City & highway mix',
    date: day(1),
    time: '09:30 AM',
    name: '',
    email: '',
    notes: '',
  })

  const bookingRef = useRef<HTMLElement | null>(null)
  const confirmHeadingRef = useRef<HTMLHeadingElement | null>(null)

  const selectedModel = models[form.model]
  const previewConfig: CarConfig = { ...config, model: form.model }
  const modelName = 'FORM ' + selectedModel.name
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
          <h1>Book a test drive.</h1>
          <p>
            Take the FORM 01 out on real roads for 45 minutes with a FORM
            specialist. Feel the instant electric power, test the air suspension
            across city streets and open highway, and find the model that fits
            how you drive.
          </p>
          <div className="consult-meta">
            <span>45 minutes</span>
            <span aria-hidden="true">·</span>
            <span>Specialist accompanied</span>
            <span aria-hidden="true">·</span>
            <span>Valid license required</span>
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
            <Action href="#compare" style="line">
              Compare models
            </Action>
          </div>
        </div>
        <div className="consult-hero-media">
          <Photo
            eager
            name="court"
            alt="FORM 01 parked in a sunlit architectural courtyard ready for a test drive"
          />
        </div>
      </section>

      <section
        id="drive-booking"
        ref={bookingRef}
        className="home-card pad light consult-card"
      >
        <div className="consult-grid">
          <div className="consult-main">
            {submitted ? (
              <div className="consult-confirm">
                <span className="consult-ref">Reference · {reference}</span>
                <h2 ref={confirmHeadingRef} tabIndex={-1}>
                  Test drive preview confirmed.
                </h2>
                <p>
                  Your sample drive details are ready below. No live appointment
                  was scheduled and no confirmation email was sent by this demo.
                </p>
                <dl className="consult-receipt">
                  <div>
                    <dt>Model</dt>
                    <dd>{modelName}</dd>
                  </div>
                  <div>
                    <dt>Showroom</dt>
                    <dd>{form.location}</dd>
                  </div>
                  <div>
                    <dt>Route</dt>
                    <dd>{form.route}</dd>
                  </div>
                  <div>
                    <dt>Date &amp; time</dt>
                    <dd>
                      {formattedDate} · {form.time} ET
                    </dd>
                  </div>
                  <div>
                    <dt>Driver</dt>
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
                  <Action onClick={() => configure(form.model)}>
                    Build this 01
                  </Action>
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
                  <h2>Schedule your drive</h2>
                  <p className="note">
                    Enter any sample details for this preview. Nothing typed
                    here leaves your browser.
                  </p>
                </div>

                <fieldset className="consult-fieldset">
                  <legend>Choose a model to drive</legend>
                  <div className="drive-choice-grid">
                    {models.map((m, i) => (
                      <button
                        key={m.name}
                        type="button"
                        className="consult-choice"
                        aria-pressed={form.model === i}
                        onClick={() => setForm({ ...form, model: i })}
                      >
                        <strong>FORM {m.name}</strong>
                        <span>
                          {m.power} hp · {m.time.toFixed(1)} s
                        </span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="consult-fieldset">
                  <legend>Choose a showroom</legend>
                  <div className="drive-choice-grid">
                    {driveLocations.map((loc) => (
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

                <label>
                  Preferred driving route
                  <select
                    value={form.route}
                    onChange={(e) =>
                      setForm({ ...form, route: e.target.value })
                    }
                  >
                    {routePreferences.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>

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
                  Notes or requests (optional)
                  <input
                    autoComplete="off"
                    maxLength={200}
                    placeholder="Bringing a guest, child seat fit check, or comparing two models"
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
                  <Action type="submit">Confirm test drive</Action>
                </div>
              </form>
            )}
          </div>

          <aside className="consult-aside" aria-label="Test drive vehicle preview">
            <div className="consult-aside-head">
              <div>
                <h3>{modelName}</h3>
                <p>
                  {form.location} · {formattedDate} · {form.time} ET
                </p>
              </div>
              <strong>{NGN(selectedModel.price)}</strong>
            </div>

            <div className="consult-aside-car">
              <Vehicle config={previewConfig} />
            </div>

            <div className="drive-spec-summary">
              <p className="drive-model-desc">{selectedModel.description}</p>
              <dl className="drive-spec-list">
                <div>
                  <dt>0–60 mph</dt>
                  <dd>{selectedModel.time.toFixed(1)} s</dd>
                </div>
                <div>
                  <dt>Horsepower</dt>
                  <dd>{selectedModel.power} hp</dd>
                </div>
                <div>
                  <dt>Torque</dt>
                  <dd>{selectedModel.torque} lb-ft</dd>
                </div>
                <div>
                  <dt>Estimated range</dt>
                  <dd>{selectedModel.range} mi</dd>
                </div>
                <div>
                  <dt>Drivetrain</dt>
                  <dd>{selectedModel.drive}</dd>
                </div>
                <div>
                  <dt>Route</dt>
                  <dd>{form.route}</dd>
                </div>
              </dl>
              <p className="note">
                All specs and starting prices are estimates. Bring a valid
                driver&apos;s license for in-person drives.
              </p>
            </div>

            <div className="consult-aside-links">
              <button type="button" onClick={() => configure(form.model)}>
                Build this 01
              </button>
              <a href="#consult">Book a consultation instead</a>
            </div>
          </aside>
        </div>
      </section>

      <section className="home-card pad light consult-locations">
        <div className="chapter">
          <div>
            <h2>Where you&apos;ll drive.</h2>
          </div>
          <p>
            Each showroom sits right next to mixed city and highway routes so
            you can experience low-speed comfort, steering response, and quiet
            highway cruising in a single drive.
          </p>
        </div>

        <div className="consult-loc-grid">
          {driveLocations.map((loc) => (
            <article key={loc.id} className="consult-loc-item">
              <div className="consult-loc-head">
                <h3>{loc.label}</h3>
                <span>{loc.subtitle}</span>
              </div>
              <p className="consult-loc-detail">{loc.route}</p>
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
                  ? 'Selected for your drive'
                  : 'Choose ' + loc.label}
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
