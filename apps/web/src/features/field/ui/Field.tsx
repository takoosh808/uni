import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { duration, match, nextAnimation, examples, sample, search, type Subject } from '../model/sample'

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
  const [selected, setSelected] = useState<Subject>()
  const [query, setQuery] = useState('')
  const [enabled, setEnabled] = useState(true)
  const [personal, setPersonal] = useState(false)
  const [seen, setSeen] = useState(false)
  const [animation, setAnimation] = useState<ReturnType<typeof nextAnimation>>()
  const reduce = useSyncExternalStore(subscribe, () => reduced.matches)
  const motion = enabled && !reduce
  const [example, setExample] = useState(examples[0])
  const { subjects } = example
  const visible = search(query, subjects)
  const links = subjects.filter(s => match(thought, s).length || manual.includes(s))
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

  function focusDetails() {
    requestAnimationFrame(() => document.getElementById('details')?.focus())
  }

  function show(text: string, local: boolean, source = example) {
    setExample(source)
    setQuery('')
    setDraft('')
    setSelected(undefined)
    setManual([])
    setPersonal(local)
    setThought(text)
    const connected = source.subjects.some(s => match(text, s).length)
    if (connected && local) setSeen(true)
    if (connected) play(local ? seen ? 'later' : 'first' : 'explore')
    else {
      setAnimation(undefined)
      focusDetails()
    }
  }

  function inspect(subject: Subject) {
    setSelected(subject)
    focusDetails()
    setQuery('')
    if (links.includes(subject)) play('explore', false)
    else setAnimation(undefined)
  }

  function link(subject: Subject) {
    setManual([...manual, subject])
    setSelected(undefined)
    setSeen(true)
    play(seen ? 'later' : 'first')
  }

  return <main className="prototype" data-motion={motion}>
    <header>
      <strong>uni</strong><span>Public field</span>
      <small>Synthetic sample</small>
      <button type="button" onClick={() => show(sample, false, examples[0])}>Reset</button>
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
      <Graph subjects={subjects} links={links} selected={selected} visible={visible} inspect={inspect}
        thought={thought} personal={personal} animation={animation} playing={playing}>{children}</Graph>
      <aside>
        <div className="tools">
          <button type="button" onClick={() => {
            if (playing) setAnimation(undefined)
            else play(seen ? 'later' : 'first')
          }} disabled={(!links.length || !motion)}>{playing ? 'Skip' : 'Replay'}</button>
          <label><input aria-label="Motion" type="checkbox" checked={motion} disabled={reduce}
            onChange={event => setEnabled(event.target.checked)} />{reduce ? 'Reduced motion' : 'Motion'}</label>
        </div>
        <input type="search" placeholder="Search this example" aria-label="Search sample thoughts"
          value={query} onChange={event => { setQuery(event.target.value); setSelected(undefined) }} />
        {query.trim() ? <>
          <h2>Search results</h2>
          {!visible.length && <p role="status">No matches in this example. Try another subject or example.</p>}
          {visible.map(s => <button className="row" key={s.title} onClick={() => inspect(s)}>{s.title} ↗</button>)}
        </> : selected ? <>
          <button onClick={() => setSelected(undefined)}>← All subjects</button>
          <p>{selected.domain} uni</p>
          <h2 id="details" tabIndex={-1}>{selected.title}</h2>
          <blockquote>{selected.thought}</blockquote>
          <p>{selected.author} · Synthetic thought</p>
          <h3>Why this connection?</h3>
          {manual.includes(selected) ? <p>You linked this subject manually.</p>
            : links.includes(selected) ? <p>Your preview and this subject share keywords from the sample index: {match(thought, selected).join(', ')}.</p>
            : <><p>No shared sample keywords.</p><button onClick={() => link(selected)}>+ Link this subject</button></>}
        </> : <>
          {!links.length && <div role="status">
            <h2 id="details" tabIndex={-1}>This thought is waiting to bloom.</h2>
            <p>In uni, the search would continue as the field grows. Community help and alerts would follow your visibility settings. Both are offline here.</p>
            <button onClick={() => { setDraft(thought); document.getElementById('draft')?.focus() }}>Expand thought ↗</button>
          </div>}
          <h2>{links.length ? 'Connections' : 'Explore subjects'}</h2>
          <p>{links.length ? 'Select a subject to see the match.' : 'Choose a subject to link it manually.'}</p>
          {[...links, ...subjects.filter(s => !links.includes(s))].map(s =>
            <button key={s.title} className="row" onClick={() => inspect(s)}>
              {links.includes(s) ? '●' : '○'} {s.title}<small>{s.domain}</small>
            </button>)}
        </>}
      </aside>
    </div>
  </main>
}
