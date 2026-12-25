import { Booklet } from './Booklet'
import React, { useState, useLayoutEffect, useRef } from 'react'
import { Action, Dialog, Photo } from './ui'
import { models, NGN, DEPOSIT, total, type CarConfig } from './data'
import { Summary, type BookingType } from './Studio'
import { Vehicle } from './Vehicle'

const titles: Record<BookingType, string> = {
  drive: 'Book a Test Drive',
  consult: 'Book a Consultation',
  reserve: 'Reserve Your 01',
}

function day(offset: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}

interface JourneyForm {
  model: number
  location: string
  date: string
  time: string
  name: string
  email: string
  topic: string
}

export interface JourneyProps {
  type: BookingType
  config: CarConfig
  close: () => void
  consult: () => void
  revisit: () => void
}

export function Journey({
  type,
  config,
  close,
  consult: consultNow,
  revisit,
}: JourneyProps) {
  const [number] = useState(
    () =>
      'F01-' +
      crypto
        .getRandomValues(new Uint32Array(1))[0]
        .toString(16)
        .toUpperCase()
        .padStart(8, '0'),
  )
  const [step, set] = useState(0)
  const [form, edit] = useState<JourneyForm>({
    model: config.model,
    location: type === 'consult' ? 'Video call' : 'New York',
    date: day(1),
    time: '09:30 AM',
    name: '',
    email: '',
    topic: 'Colors & interior',
  })
  const reserve = type === 'reserve',
    consult = type === 'consult'
  const heading = useRef<HTMLHeadingElement | null>(null)
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true })
    const dialog = heading.current?.closest('dialog')
    if (dialog) dialog.scrollTop = 0
  }, [step])
  const title = titles[type]
  const bind = <K extends keyof JourneyForm>(key: K) => ({
    value: form[key],
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) =>
      edit({
        ...form,
        [key]: key === 'model' ? Number(e.target.value) : e.target.value,
      }),
  })
  const select = (
    key: Exclude<keyof JourneyForm, 'model'>,
    label: string,
    items: string[],
  ) => (
    <label>
      {label}
      <select {...bind(key)}>
        {items.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )
  const name = 'FORM ' + models[form.model].name
  const date = new Date(form.date + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  if (reserve && step === 2)
    return (
      <Dialog
        title="Reservation preview"
        close={close}
        kind="commission journey"
      >
        <div className="commission-art">
          <h2 tabIndex={-1} ref={heading}>
            Your {name} build.
          </h2>
          <Vehicle config={config} />
          <span>Reference · {number}</span>
        </div>
        <div className="receipt">
          <h3>Prepared for {form.name}</h3>
          <p>
            {form.location} showroom · Sample {NGN(DEPOSIT)} deposit preview. No order
            has been submitted and no card was charged.
          </p>
          <Summary config={config} />
          <Booklet config={config} number={number} />
          <div className="duo">
            <Action onClick={close}>Close</Action>
            <button onClick={revisit}>Edit build</button>
            <button onClick={consultNow}>Book a consultation</button>
          </div>
        </div>
      </Dialog>
    )
  return (
    <Dialog title={title} close={close} kind="journey">
      <h2 ref={heading} tabIndex={-1}>
        {
          [
            title,
            reserve ? 'Confirm your reservation' : 'Confirm your visit',
            reserve ? 'Reservation preview' : 'Booking preview',
          ][step]
        }
      </h2>
      {reserve ? (
        <Vehicle config={config} />
      ) : (
        <Photo eager name={consult ? 'materials' : 'court'} alt="" />
      )}
      {step === 2 ? (
        <>
          <h3>{name}</h3>
          <p>
            {reserve
              ? 'Your ' +
                NGN(total(config)) +
                ' build has been saved locally. No order was placed and no payment was processed.'
              : form.location +
                ' · ' +
                date +
                ' at ' +
                form.time +
                ' ET. No live appointment was scheduled.'}{' '}
            No confirmation email was sent by this demo.
          </p>
          <Action onClick={close}>Close</Action>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            set(step + 1)
          }}
        >
          {step === 0 ? (
            <>
              {reserve ? (
                <>
                  <h3>
                    {name} · {NGN(total(config))}
                  </h3>
                  <p>
                    Review your options before previewing a sample {NGN(DEPOSIT)}{' '}
                    refundable deposit. No payment details are needed.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    {consult
                      ? 'Meet a FORM specialist for 45 minutes to see paint and interior samples, review your build, or plan delivery.'
                      : 'Choose a model for a 45-minute test drive with a FORM specialist. All times are Eastern Time.'}
                  </p>
                  <label>
                    Model
                    <select {...bind('model')}>
                      {models.map((m, i) => (
                        <option key={i} value={i}>
                          FORM {m.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  {consult &&
                    select('topic', 'Topic', [
                      'Colors & interior',
                      'Performance & range',
                      'Review my build',
                      'Delivery & pickup',
                    ])}
                </>
              )}
              {select('location', reserve ? 'Delivery location' : 'Location', [
                ...(consult ? ['Video call'] : []),
                'New York',
                'Los Angeles',
                'Miami',
              ])}
              {!reserve && (
                <div className="dates">
                  <label>
                    Preferred date
                    <input
                      type="date"
                      required
                      min={day(1)}
                      max={day(90)}
                      {...bind('date')}
                    />
                  </label>
                  {select('time', 'Time (ET)', [
                    '09:30 AM',
                    '11:30 AM',
                    '2:30 PM',
                    '4:30 PM',
                  ])}
                </div>
              )}
              <p className="note">
                Enter any sample details for this preview. Nothing typed here
                leaves your browser.
              </p>
              <label>
                Your name
                <input
                  required
                  autoComplete="off"
                  pattern=".*\S.*"
                  maxLength={80}
                  placeholder="Alex Morgan"
                  {...bind('name')}
                />
              </label>
              <label>
                Email address
                <input
                  type="email"
                  required
                  autoComplete="off"
                  placeholder="alex@example.com"
                  {...bind('email')}
                />
              </label>
              <Action type="submit">Continue</Action>
            </>
          ) : (
            <>
              <h3>{name}</h3>
              {reserve ? (
                <Summary config={config} />
              ) : (
                <p>
                  {date} · {form.time} ET
                  <br />
                  {consult ? form.topic : 'Test drive'}
                </p>
              )}
              {consult && form.topic === 'Review my build' && (
                <Summary config={{ ...config, model: Number(form.model) }} />
              )}
              <p>
                {form.name}
                <br />
                {form.email}
                <br />
                {form.location}
              </p>
              {reserve && (
                <p>
                  Sample {NGN(DEPOSIT)} deposit applied toward your total. Remaining
                  estimate {NGN(total(config) - DEPOSIT)} before taxes, fees, and
                  delivery.
                </p>
              )}
              <label className="accept">
                <input type="checkbox" required />I understand this is a
                preview. No {reserve ? 'order or charge' : 'booking'} will be
                made.
              </label>
              <div className="duo">
                <Action type="submit">
                  Confirm {reserve ? 'reservation' : 'booking'}
                </Action>
                <button type="button" onClick={() => set(0)}>
                  Edit details
                </button>
              </div>
            </>
          )}
        </form>
      )}
    </Dialog>
  )
}
