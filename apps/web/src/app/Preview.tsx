import { useState } from 'react'
import { Network } from './Network'

const connections = [
  ['automation', 'Automation', 'Technology'],
  ['source', 'Open source', 'Technology'],
  ['productivity', 'Productivity', 'Economics'],
  ['leisure', 'The value of leisure', 'Philosophy'],
  ['work', 'Shorter workweeks', 'Philosophy'],
] as const

export function Preview() {
  const [list, setList] = useState(false)
  const [focus, setFocus] = useState(false)
  return (
    <main>
      <header>
        <strong>uni</strong>
        <span>Public field</span>
        <small>Synthetic sample</small>
        <button type="button" onClick={() => setList(!list)}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20">
            <path d={list ? 'M2 7L11 2 17 12 7 17Z M2 7L17 12' : 'M1 5H3M6 5H19M1 10H3M6 10H19M1 15H3M6 15H19'} />
          </svg>
          {list ? 'Graph' : 'List'}
        </button>
      </header>
      <section className={list ? 'list' : focus ? 'field focus' : 'field'}>
        {!list && <>
          <Network compact={false} />
          <Network compact />
          <div aria-hidden="true" className="groups">
            <span>Technology uni</span><span>Economics uni</span><span>Philosophy uni</span>
          </div>
        </>}
        <div className="idea">
          <h1>Who owns the <br />time AI saves?</h1>
          <p>Mira Chen &nbsp; · &nbsp; {connections.length} connections</p>
        </div>
        <ul aria-label="Connected ideas">
          {connections.map(([id, title, group]) =>
            <li className={id} key={id}>{title}<span>{group} uni</span></li>
          )}
        </ul>
      </section>
      {!list && <footer>
        <span>Connected</span>
        {!focus && <span>Related</span>}
        <button type="button" aria-pressed={focus} onClick={() => setFocus(!focus)}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20">
            <path d="M2 7V2H7M13 2H18V7M18 13V18H13M7 18H2V13" />
            <circle cx="10" cy="10" r="3" />
          </svg>
          Focus
        </button>
      </footer>}
    </main>
  )
}
