import { StudioStage, Tools, FinishCompare, Detail } from './Showroom'
import { AnimatedPrice } from './Film'
import { Booklet } from './Booklet'
import { media } from './media'
import React, { useState, useRef, useLayoutEffect } from 'react'
import {
  groups,
  models,
  NGN,
  initial,
  total,
  selections,
  specs,
  type CarConfig,
  type GroupKey,
  type OptionGroup,
} from './data'
import { Vehicle, angles } from './Vehicle'
import { Action, Icon, Arrows, Dialog, useSwipe } from './ui'

export type BookingType = 'drive' | 'consult' | 'reserve'

export function Summary({ config }: { config: CarConfig }) {
  return (
    <div className="summary">
      <dl>
        {selections(config).map((o) => (
          <div key={o.name}>
            <dt>{o.name}</dt>
            <dd>{o.price ? NGN(o.price) : 'Standard'}</dd>
          </div>
        ))}
        <div>
          <dt>Total price</dt>
          <dd>{NGN(total(config))}</dd>
        </div>
      </dl>
      <p className="note">
        Estimated price before taxes, registration, and delivery.
      </p>
    </div>
  )
}

export interface StudioProps {
  config: CarConfig
  update: (c: CarConfig) => void
  saved: CarConfig[]
  save: (c: CarConfig) => void
  book: (type: BookingType, model?: number) => void
  interior: boolean
  storage: boolean
}

export function Studio({
  config: c,
  update,
  saved,
  save,
  book,
  interior,
  storage,
}: StudioProps) {
  const [frame, rotate] = useState(4),
    [inside, enter] = useState(interior),
    [scene, setScene] = useState(0),
    [lit, setLit] = useState(true)
  const view = inside
    ? 3
    : frame === 0
      ? 1
      : frame === 8
        ? 2
        : frame === 4 || frame === 12
          ? 0
          : -1
  function angle(index: number) {
    enter(index === 3)
    if (index !== 3) rotate([4, 0, 8][index])
  }
  const [key, open] = useState<GroupKey | ''>(interior ? 'cabin' : 'paint'),
    [modal, show] = useState<'' | 'compare' | 'material' | 'wheel' | 'view' | 'summary'>('')
  const [zoom, zoomIn] = useState(false)
  const expanded = useRef<HTMLDivElement | null>(null)
  useLayoutEffect(() => {
    if (zoom && expanded.current)
      expanded.current.scrollLeft =
        (expanded.current.scrollWidth - expanded.current.clientWidth) / 2
  }, [zoom, view])
  const move = (d: number) => {
    enter(false)
    rotate((v) => ((v < 0 ? 4 : v) + 16 + d) % 16)
  }
  const swipe = useSwipe(move)
  const isSaved = saved.some((s) => JSON.stringify(s) === JSON.stringify(c))
  function focus(k: GroupKey) {
    if (k === 'cabin' || k === 'trim') angle(3)
    else if (k === 'wheel' || k === 'model' || (k === 'paint' && view === 3))
      angle(0)
  }
  function change(k: GroupKey, i: number) {
    focus(k)
    if (k === 'packs')
      update({
        ...c,
        packs: c.packs.includes(i)
          ? c.packs.filter((v) => v !== i)
          : [...c.packs, i].sort(),
      })
    else update({ ...c, [k]: i })
  }
  const caption = (
    <div className="angles">
      {angles.map((name, i) => (
        <button key={name} aria-pressed={view === i} onClick={() => angle(i)}>
          {name}
        </button>
      ))}
    </div>
  )
  const stage = (full = false) => (
    <StudioStage
      c={c}
      frame={frame}
      setFrame={rotate}
      scene={scene}
      lit={lit}
      zoom={full}
      wheel={!full && key === 'wheel'}
      detail={() => show('wheel')}
    />
  )
  const vehicle = (
    <div className="viewer" {...swipe}>
      <Vehicle view={view} config={c} />
    </div>
  )
  const reserve = () => {
    show('')
    book('reserve', c.model)
  }
  return (
    <div className="home-card studio">
      <div className={'display mode' + scene + (inside ? ' in' : '')}>
        <Tools
          scene={scene}
          setScene={setScene}
          lit={lit}
          setLit={setLit}
          frame={frame}
          setFrame={rotate}
          inside={inside}
          compare={() => show('compare')}
          detail={() => show('material')}
        />
        <button
          className="circle enlarge"
          aria-label="Open full-screen viewer"
          onClick={() => {
            zoomIn(false)
            show('view')
          }}
        >
          <Icon name="expand" />
        </button>
        {inside ? vehicle : stage()}
        <div className="view-controls">
          {caption}
          <Arrows move={move} />
        </div>
      </div>
      <div className="choices">
        <div className="studio-title">
          <h1>FORM {models[c.model].name}</h1>
        </div>
        {(Object.entries(groups) as [GroupKey, OptionGroup][]).map(([k, g]) => {
          const chosen =
            k === 'packs' ? c.packs.length + ' added' : g.items[c[k]].name
          return (
            <div key={k} className="group">
              <button
                className="group-toggle"
                aria-expanded={key === k}
                onClick={(e) => {
                  const el = e.currentTarget
                  open(key === k ? '' : k)
                  if (key !== k) {
                    focus(k)
                    requestAnimationFrame(() => {
                      const parent = el.parentElement
                      const box = parent?.closest('.choices')
                      if (
                        parent &&
                        box &&
                        parent.getBoundingClientRect().bottom >
                          box.getBoundingClientRect().bottom
                      )
                        box.scrollTop +=
                          el.getBoundingClientRect().top -
                          box.getBoundingClientRect().top
                    })
                  }
                }}
              >
                {g.label}
                <span>{chosen}</span>
                <Icon name="plus" size={16} rotate={key === k ? 45 : 0} />
              </button>
              {key === k && (
                <div className="options">
                  {g.items.map((o, i) => {
                    const on = k === 'packs' ? c.packs.includes(i) : c[k] === i
                    return (
                      <button
                        key={i}
                        aria-pressed={on}
                        onClick={() => change(k, i)}
                      >
                        {o.color && (
                          <span
                            className={'swatch ' + k}
                            style={{ backgroundColor: o.color }}
                          />
                        )}
                        {k === 'wheel' && (
                          <img crossOrigin="anonymous" src={media('wheel' + i)} alt="" />
                        )}
                        <span>
                          {o.name}
                          <small>
                            {k === 'model'
                              ? o.power + ' hp · ' + o.range + ' mi'
                              : o.description}
                          </small>
                        </span>
                        <span>{o.price ? NGN(o.price) : 'Standard'}</span>
                        <span className={k === 'packs' ? 'tick packs' : 'tick'}>
                          {on && <Icon name="check" size={14} />}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
        <div className="aux">
          <a href="#compare">Compare models</a>
          <button onClick={() => book('consult', c.model)}>
            Book a consultation
          </button>
        </div>
      </div>
      <div className="totalbar">
        <div>
          <button className="cost" onClick={() => show('summary')}>
            Price summary <Icon rotate={-90} size={15} />
            <strong aria-label={NGN(total(c))} aria-live="polite">
              <AnimatedPrice format={NGN} value={total(c)} />
            </strong>
          </button>
        </div>
        <button
          onClick={() => {
            if (!isSaved) save(c)
            show('summary')
          }}
          className="save"
        >
          <Icon name={isSaved ? 'check' : 'save'} size={18} />
          {isSaved ? 'Saved' : 'Save'}
        </button>
        <Action onClick={reserve}>Reserve</Action>
      </div>
      {modal === 'compare' ? (
        <FinishCompare
          c={c}
          saved={saved}
          inside={inside}
          close={() => show('')}
        />
      ) : modal === 'material' || modal === 'wheel' ? (
        <Detail c={c} wheel={modal === 'wheel'} close={() => show('')} />
      ) : (
        modal && (
          <Dialog
            title={modal === 'view' ? 'Full-screen view' : 'Build summary'}
            close={() => show('')}
            kind={modal === 'view' ? 'fullview' : ''}
          >
            {modal === 'view' ? (
              <>
                <button
                  aria-pressed={zoom}
                  className="zoom action line"
                  onClick={() => zoomIn(!zoom)}
                >
                  {zoom ? 'Reset zoom' : 'Zoom in'}
                </button>
                <div
                  ref={expanded}
                  className={'zoom-area ' + (zoom ? 'zoomed' : '')}
                  tabIndex={zoom ? 0 : undefined}
                >
                  {inside ? (
                    <div {...(zoom ? {} : swipe)}>
                      <Vehicle config={c} view={3} />
                    </div>
                  ) : (
                    stage(zoom)
                  )}
                </div>
                {caption}
              </>
            ) : (
              <>
                <h2>FORM {models[c.model].name}</h2>
                <Vehicle config={c} />
                <Summary config={c} />
                <Booklet config={c} />
                {!storage && (
                  <p role="alert">
                    Local browser storage is disabled. Selections remain until
                    you reload.
                  </p>
                )}
                <div className="duo">
                  <Action onClick={reserve}>Reserve</Action>
                  {isSaved ? (
                    <Action style="line" href="#saved">
                      Saved builds
                    </Action>
                  ) : (
                    <Action style="line" onClick={() => save(c)}>
                      Save build
                    </Action>
                  )}
                </div>
              </>
            )}
          </Dialog>
        )
      )}
    </div>
  )
}

export interface SavedProps {
  saved: CarConfig[]
  remove: (index: number) => void
  update: (c: CarConfig) => void
  book: (type: BookingType, model?: number) => void
  storage: boolean
}

export function Saved({ saved, remove, update, book, storage }: SavedProps) {
  return (
    <div className="card-stack saved-page">
      <section className="home-card pad light page saved-head">
        <h1>Saved builds</h1>
        <p>
          {!storage
            ? 'Local storage is disabled. Saved builds clear on reload.'
            : saved.length
              ? 'Your saved builds are kept in this browser.'
              : 'You haven’t saved any builds yet.'}
        </p>
        <Action href="#configure" style="line">
          Back to configurator
        </Action>
      </section>
      {saved.map((c, i) => (
        <article
          className="home-card pad light build build-card"
          key={JSON.stringify(c)}
        >
          <Vehicle config={c} />
          <div>
            <h2>FORM {models[c.model].name}</h2>
            <Summary config={c} />
            <Booklet config={c} />
            <div className="duo">
              <Action
                onClick={() => {
                  update(c)
                  book('reserve', c.model)
                }}
              >
                Reserve
              </Action>
              <Action
                style="line"
                onClick={() => {
                  update(c)
                  location.hash = 'configure'
                }}
              >
                Edit build
              </Action>
              <button className="remove" onClick={() => remove(i)}>
                Delete
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

export interface CompareProps {
  configure: (model: number) => void
  ids: number[]
  set: (ids: number[]) => void
  diff: boolean
  toggle: (next: boolean) => void
}

export function Compare({ configure, ids, set, diff, toggle }: CompareProps) {
  return (
    <section className="home-card pad light page compare">
      <h1>Compare models</h1>
      <p className="note">
        Select two or three models below. All specs and prices are estimates.
      </p>
      <div className="tools">
        {models.map((m, i) => (
          <label key={i}>
            <input
              type="checkbox"
              checked={ids.includes(i)}
              disabled={ids.length === 2 && ids.includes(i)}
              onChange={() =>
                set(
                  ids.includes(i)
                    ? ids.filter((j) => j !== i)
                    : [...ids, i].sort(),
                )
              }
            />
            {m.name}
          </label>
        ))}
        <label>
          <input
            type="checkbox"
            checked={diff}
            onChange={() => toggle(!diff)}
          />
          Only differences
        </label>
      </div>
      <table style={{ '--cols': ids.length } as React.CSSProperties}>
        <thead>
          <tr>
            <th scope="col" className="feature">
              FORM 01
            </th>
            {ids.map((i) => (
              <th key={i} scope="col">
                <Vehicle config={{ ...initial, paint: [1, 0, 2][i] }} />
                {models[i].name}
                <small>{NGN(models[i].price)}</small>
                <button
                  onClick={() => configure(i)}
                  aria-label={'Configure ' + models[i].name}
                >
                  Configure
                </button>
              </th>
            ))}
          </tr>
        </thead>
        {specs.map(([section, rows]) => {
          const show = rows.filter(
            ([, fn]) =>
              !diff || new Set(ids.map((i) => fn(models[i]))).size > 1,
          )
          return show.length ? (
            <tbody key={section}>
              <tr>
                <th colSpan={ids.length + 1} className="category">
                  {section}
                </th>
              </tr>
              {show.map(([title, fn]) => (
                <tr key={title}>
                  <th scope="row">{title}</th>
                  {ids.map((i) => (
                    <td key={i}>{fn(models[i])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          ) : null
        })}
      </table>
    </section>
  )
}
