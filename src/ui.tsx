import { media } from './media'
import React, { useEffect, useRef } from 'react'

export function Logo() {
  return (
    <svg
      viewBox="0 0 172 26"
      className="logo"
      role="img"
      aria-label="FORM"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M0 1H35L33 6H0ZM0 11H30L28 16H6V25H0ZM51 1H68Q78 1 78 11V15Q78 25 68 25H51Q41 25 41 15V11Q41 1 51 1ZM52 6Q47 6 47 11V15Q47 20 52 20H67Q72 20 72 15V11Q72 6 67 6ZM86 1H112C125 1 125 16 115 17L124 25H115L107 17H92V25H86V12H111C117 12 117 6 111 6H86ZM131 25V1H138L151 15L164 1H171V25H165V9L152 23H150L137 9V25Z"
      />
    </svg>
  )
}

const paths = {
  arrow: 'M3 12h18m-8-8 8 8-8 8',
  up: 'M5 19 19 5M5 5h14v14',
  menu: 'M0 8h24M0 16h24',
  close: 'M4 4l16 16M20 4 4 20',
  plus: 'M4 12h16M12 4v16',
  check: 'M3 12l6 6L21 6',
  save: 'M5 3h14v18l-7-5-7 5z',
  expand: 'M3 9V3h6M15 3h6v6M21 15v6h-6m-6 0H3v-6',
} as const

export type IconName = keyof typeof paths

export interface IconProps {
  name?: IconName
  size?: number
  rotate?: number
}

export function Icon({ name = 'arrow', size = 20, rotate = 0 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ transform: 'rotate(' + rotate + 'deg)' }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export interface PhotoProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  name: string
  alt?: string
  eager?: boolean
}

export function Photo({ name, alt = '', eager = false, ...props }: PhotoProps) {
  const src = media(name)
  const sizes = ['hero', 'rear', 'road', 'cabin', 'chassis'].includes(name)
  return (
    <img
      crossOrigin="anonymous"
      src={src}
      alt={alt}
      srcSet={
        sizes ? media(name + '-sm') + ' 1280w, ' + src + ' 2560w' : undefined
      }
      sizes={sizes ? '100vw' : undefined}
      loading={eager ? 'eager' : 'lazy'}
      {...props}
    />
  )
}

export interface ActionProps {
  children: React.ReactNode
  href?: string
  onClick?: React.MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>
  style?: string
  icon?: IconName | null
  type?: 'button' | 'submit' | 'reset'
  className?: string
  'aria-label'?: string
}

export function Action({
  children,
  href,
  onClick,
  style = '',
  icon = null,
  ...rest
}: ActionProps) {
  const showIcon = icon && icon !== 'arrow' && icon !== 'up'
  const className = 'action ' + style
  if (href) {
    return (
      <a
        className={className}
        href={href}
        onClick={onClick as React.MouseEventHandler<HTMLAnchorElement>}
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
        {showIcon && <Icon name={icon} size={18} />}
      </a>
    )
  }
  return (
    <button
      className={className}
      onClick={onClick as React.MouseEventHandler<HTMLButtonElement>}
      {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
      {showIcon && <Icon name={icon} size={18} />}
    </button>
  )
}

export function Arrows({ move }: { move: (dir: number) => void }) {
  return (
    <div className="arrows">
      {[-1, 1].map((dir) => (
        <button
          key={dir}
          type="button"
          aria-label={dir === 1 ? 'Next angle' : 'Previous angle'}
          className="circle"
          onClick={() => move(dir)}
        >
          <Icon rotate={dir === 1 ? 0 : 180} />
        </button>
      ))}
    </div>
  )
}

export function useSwipe(move: (dir: number) => void) {
  const start = useRef<React.Touch | null>(null)
  return {
    onTouchStart: (e: React.TouchEvent) => {
      start.current = e.touches[0]
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!start.current) return
      const dx = e.changedTouches[0].clientX - start.current.clientX,
        dy = e.changedTouches[0].clientY - start.current.clientY
      if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) move(dx > 0 ? -1 : 1)
      start.current = null
    },
  }
}

export interface DialogProps {
  title: string
  close: () => void
  children: React.ReactNode
  kind?: string
}

export function Dialog({ title, close, children, kind = '' }: DialogProps) {
  const ref = useRef<HTMLDialogElement | null>(null)
  useEffect(() => {
    const el = ref.current,
      restore = document.activeElement as HTMLElement | null
    el?.showModal()
    return () => {
      el?.close()
      restore?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      className={kind}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      aria-label={title}
    >
      <div className="dialog-bar">
        {kind === 'menu' && <Logo />}
        <button
          type="button"
          onClick={close}
          className="close circle"
          aria-label="Close dialog"
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="sheet">{children}</div>
    </dialog>
  )
}
