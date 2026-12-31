import { flushSync } from 'react-dom'
import { neighbors } from '../model/branches'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { duration, match, nextAnimation, examples, sample, navigation, subjectLabel, type Subject } from '../model/sample'

import { Graph } from './Graph'

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
function subscribe(update: () => void) {
  reduced.addEventListener('change', update)
  return () => reduced.removeEventListener('change', update)
}

export function Field({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState('')
  const [thought, setThought] = useState(sample)
  const [manual, setManual] = useState<Subject[]>([])
  const [selection, setSelection] = useState<{ subject: Subject, origin: 'graph' | 'list', focus: boolean }>()
  const selected = selection?.subject
  const returnFocus = useRef<string | undefined>(undefined)
  const [query, setQuery] = useState('')
  const [enabled, setEnabled] = useState(true)
  const [personal, setPersonal] = useState(false)
  const [seen, setSeen] = useState(false)
  const [animation, setAnimation] = useState<ReturnType<typeof nextAnimation>>()
  const reduce = useSyncExternalStore(subscribe, () => reduced.matches)
  const motion = enabled && !reduce
  const [example, setExample] = useState(examples[0])
  const [center, setCenter] = useState<Subject>()
  const subjects = useMemo(() => center ? neighbors(center, example.subjects) : example.subjects, [center, example])
  const { ordered, links } = navigation(subjects, thought, center ? subjects : manual, query)
  const playing = motion && animation !== undefined

  useEffect(() => {
    if (!animation) return
    const id = window.setTimeout(() => setAnimation(undefined), motion ? animation.ms : 0)
    return () => window.clearTimeout(id)
  }, [animation, motion])

  function play(kind: Parameters<typeof duration>[0], center = true) {
    if (center) requestAnimationFrame(() => document.querySelector(".map h1")?.scrollIntoView({ block: "center" }))
    const ms = duration(kind, motion)
    setAnimation(previous => nextAnimation(previous, ms))
  }

  function transition(change: () => void) {
    if (motion && document.startViewTransition) {
      document.startViewTransition(() => flushSync(change))
    } else change()
  }

  function recenter(subject: Subject) {
    transition(() => {
      setCenter(subject)
      setSelection(undefined)
      setQuery('')
      play('explore', false)
    })
  }

  useLayoutEffect(() => {
    if (!center) return
    const heading = document.querySelector<HTMLElement>('.map h1')
    if (!heading) return
    heading.focus({ preventScroll: true })
    const { top, bottom } = heading.getBoundingClientRect()
    if (top < 0 || bottom > window.innerHeight) heading.scrollIntoView({ block: 'center' })
  }, [center])

  function focusDetails() {
    requestAnimationFrame(() => document.getElementById('details')?.focus())
  }

  function show(text: string, local: boolean, source = example, scroll = true) {
    setCenter(undefined)
    setExample(source)
    setQuery('')
    setDraft('')
    setSelection(undefined)
    setManual([])
    setPersonal(local)
    setThought(text)
    const connected = source.subjects.some(s => match(text, s).length)
    if (connected && local) setSeen(true)
    if (connected) play(local ? seen ? 'later' : 'first' : 'explore', scroll)
    else {
      setAnimation(undefined)
      focusDetails()
    }
  }

  useLayoutEffect(() => {
    if (selection?.focus) document.getElementById('details')?.focus()
    else if (returnFocus.current) {
      document.getElementById(returnFocus.current)?.focus()
      returnFocus.current = undefined
    }
  }, [selection])

  function back() {
    if (!selection) return
    returnFocus.current = selection.origin + '-' + encodeURIComponent(selection.subject.title)
    setSelection(undefined)
  }

  function inspect(subject: Subject, origin: 'graph' | 'list', focus = true) {
    setSelection({ subject, origin, focus })
    if (links.includes(subject)) play('explore', false)
    else setAnimation(undefined)
  }

  function link(subject: Subject) {
    setManual([...manual, subject])
    back()
    setSeen(true)
    play(seen ? 'later' : 'first', false)
  }

  return <main onKeyDown={event => {
    if (event.key === 'Escape' && selection) {
      event.preventDefault()
      back()
    }
  }} className="prototype" data-motion={motion}>
    <header>
      <strong>uni</strong><span>Public field</span>
      <small>Synthetic sample</small>
      <button type="button" onClick={() => transition(() => show(sample, false, examples[0], false))}>Reset</button>
    </header>
    <form className="composer" onSubmit={event => {
      event.preventDefault()
      if (draft.trim()) show(draft.trim(), true)
    }}>
      <input id="draft" aria-label="Your thought" placeholder="What are you thinking?" maxLength={280}
        value={draft} onChange={event => setDraft(event.target.value)} />
      <button disabled={!draft.trim()}>Bloom ↗</button>
      <label className="example">Example
        <select value={example.label} onChange={event => {
          const next = examples.find(item => item.label === event.target.value)
          if (next) show(next.thought, false, next)
        }}>
          {examples.map(item => <option key={item.label}>{item.label}</option>)}
        </select>
      </label>
      <p>Local preview · Switching examples replaces your thought. Nothing is saved or published.</p>
    </form>
    <div className="workspace">
      <Graph subjects={ordered} links={links} selected={selected} inspect={(s, keyboard) => inspect(s, 'graph', keyboard)}
        recenter={recenter} centerSubject={center} thought={center?.thought ?? thought} personal={personal} animation={animation} playing={playing}>{children}</Graph>
      <aside>
        <div className="tools">
          <button type="button" onClick={() => {
            if (playing) setAnimation(undefined)
            else play(seen ? 'later' : 'first')
          }} disabled={(!links.length || !motion)}>{playing ? 'Skip' : 'Replay'}</button>
          <small id="graph-keys">Use arrow keys to move. Double-click, tap twice or press Shift+Enter to center a subject.</small>
          <label><input aria-label="Motion" type="checkbox" checked={motion} disabled={reduce}
            onChange={event => setEnabled(event.target.checked)} />{reduce ? 'Reduced motion' : 'Motion'}</label>
        </div>
        <input type="search" placeholder="Search this example" aria-label="Search sample thoughts"
          value={query} onChange={event => { setQuery(event.target.value); setSelection(undefined) }} />
        {selected ? <>
          <button onClick={back}>← Back to {query.trim() ? 'results' : 'all subjects'}</button>
          <p>{selected.domain} uni</p>
          <h2 id="details" tabIndex={-1}>{selected.title}</h2>
          <button type="button" onClick={() => recenter(selected)}>Center</button>
          <blockquote>{selected.thought}</blockquote>
          <p>{selected.author} · Synthetic thought</p>
          <h3>Why this connection?</h3>
          {center ? <p>This subject has a direct link to {center.title}.</p> : manual.includes(selected) ? <p>You linked this subject manually.</p>
            : links.includes(selected) ? <p>Your preview and this subject share keywords from the sample index: {match(thought, selected).join(', ')}.</p>
            : <><p>No shared sample keywords.</p><button onClick={() => link(selected)}>+ Link this subject</button></>}
        </> : <>
          {!query.trim() && !links.length && <div role="status">
            <h2 id="details" tabIndex={-1}>This thought is waiting to bloom.</h2>
            <p>In uni, the search would continue as the field grows. Community help and alerts would follow your visibility settings. Both are offline here.</p>
            <button onClick={() => { setDraft(thought); document.getElementById('draft')?.focus() }}>Expand thought ↗</button>
          </div>}
          <h2>{query.trim() ? 'Search results' : links.length ? 'Connections' : 'Explore subjects'}</h2>
          {ordered.length ? <>
            <p>● Connected · ○ Not connected. Select a subject for details.</p>
            <ul className="subjects">
              {ordered.map(s => <li key={s.title}>
                <button id={'list-' + encodeURIComponent(s.title)} className="row"
                  aria-label={subjectLabel(s, links)} onClick={() => inspect(s, 'list')}>
                  {links.includes(s) ? '●' : '○'} {s.title}<small>{s.domain}</small>
                </button>
              </li>)}
            </ul>
          </> : <p role="status">No matches in this example. Try another subject or example.</p>}
        </>}
      </aside>
    </div>
  </main>
}
