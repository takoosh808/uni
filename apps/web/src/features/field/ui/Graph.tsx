import { activation, type Tap } from '../model/activation'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { fitHeading, graphHeight } from '../model/layout'
import { arrowTarget, subjectLabel, type Subject, type nextAnimation } from '../model/sample'

interface GraphProps {
  children: ReactNode
  subjects: Subject[]
  links: Subject[]
  selected: Subject | undefined
  inspect: (subject: Subject, keyboard: boolean) => void
  recenter: (subject: Subject) => void
  centerSubject: Subject | undefined
  thought: string
  personal: boolean
  animation: ReturnType<typeof nextAnimation>
  playing: boolean
}

function nodeName(subject?: Subject) {
  return 'subject-' + (subject?.title.replaceAll(' ', '-') ?? 'origin')
}

interface Geometry { clearance: number, w: number, h: number }

function branch({ x, y }: Subject, { clearance, w, h }: Geometry) {
  const point = (a: number, b: number) => `${a * w} ${b * h}`
  const direction = y < 50 ? -1 : 1
  const edge = 50 + direction * clearance
  const bend = edge + (y - edge) * .65
  return `M${point(50, edge)} C${point(50, bend)} ${point(x, bend)} ${point(x, y)}`
}

export function Graph({ children, subjects, links, selected, inspect, recenter, centerSubject,
  thought, personal, animation, playing }: GraphProps) {
  const tap = useRef<Tap | undefined>(undefined)
  const touch = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const [geometry, setGeometry] = useState({ clearance: 18, w: 1, h: 1 })
  useLayoutEffect(() => {
    const title = heading.current
    const center = title?.parentElement
    const map = center?.parentElement
    if (!title || !center || !map) return
    const fit = () => {
      const size = fitHeading(map.clientWidth, candidate => {
        title.style.fontSize = candidate + 'px'
        return center.offsetHeight
      })
      title.style.fontSize = size + 'px'
      map.style.setProperty('--graph-height', graphHeight(center.offsetHeight) + 'px')
      const h = map.clientHeight / 100
      setGeometry({ w: map.clientWidth / 100, h, clearance: center.offsetHeight / (2 * h) })
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(center)
    observer.observe(map)
    return () => observer.disconnect()
  }, [thought, personal, links.length])

  const ms = animation?.ms ?? 0
  const stagger = links.length > 1 ? .48 * ms / (links.length - 1) : 0
  const draw = ms * .89 - stagger * (links.length - 1)
  return <section aria-label="Thought graph" className="map">
    {children}
    <svg aria-hidden="true">
      {links.map((s, i) => <path key={s.title + String(animation?.id)}
        className={playing ? 'drawing' : ''}
        style={{ animationDuration: draw + 'ms', animationDelay: i * stagger + 'ms',
          opacity: selected && selected !== s ? .18 : 1 }}
        pathLength="1" d={branch(s, geometry)} />)}
    </svg>
    <div className="center" style={{ viewTransitionName: nodeName(centerSubject) }}>
      <h1 ref={heading} tabIndex={-1}>{thought}</h1>
      <p aria-live="polite">{centerSubject?.author ?? (personal ? 'Your preview' : 'Mira Chen')} · {links.length} {links.length === 1 ? 'connection' : 'connections'}</p>
    </div>
    {subjects.map(s => {
      const index = links.indexOf(s)
      return <button key={s.title} type="button" aria-pressed={s === selected}
        aria-label={subjectLabel(s, links)} id={'graph-' + encodeURIComponent(s.title)}
        aria-describedby="graph-keys" aria-keyshortcuts="Shift+Enter"
        onKeyDown={event => {
          if (event.key === 'Enter' && event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey) {
            event.preventDefault()
            if (!event.repeat) recenter(s)
            return
          }
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
          const next = arrowTarget(subjects, s, event.key)
          if (!next) return
          event.preventDefault()
          document.getElementById('graph-' + encodeURIComponent(next.title))?.focus()
        }}
        className={index >= 0 ? 'linked' : ''}
        style={{ viewTransitionName: nodeName(s), left: s.x + '%', top: s.y + '%', color: selected && selected !== s ? 'var(--muted)' : undefined }}
        onPointerDown={event => { touch.current = event.pointerType === 'touch' }}
        onDoubleClick={() => { if (!touch.current) recenter(s) }}
        onClick={event => {
          const result = activation(event.detail, touch.current, { subject: s, time: event.timeStamp }, tap.current)
          tap.current = result.tap
          if (result.action === 'center') recenter(s)
          else inspect(s, result.action === 'details')
        }}>
        <span key={animation?.id} aria-hidden="true"
          className={playing && index >= 0 ? 'dot arriving' : 'dot'}
          style={{ animationDelay: draw + index * stagger + 'ms', animationDuration: ms * .11 + 'ms' }} />
        <b className={s.y < 50 ? 'above' : ''}>{s.title}</b>
      </button>
    })}
  </section>
}
