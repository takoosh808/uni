export const sample = 'Who owns the time open-source AI saves?'

export interface Subject {
  title: string
  domain: string
  keywords: string
  phrases?: string[]
  thought: string
  author: string
  x: number
  y: number
}

export const subjects: Subject[] = [
  { title: 'AI', domain: 'Technology', keywords: 'ai automation automate automated robots technology',
    phrases: ['artificial intelligence', 'machine learning'],
    thought: 'When AI handles routine work, who takes on the harder cases?', author: 'Kai Li', x: 21, y: 22 },
  { title: 'Open source', domain: 'Technology', keywords: 'opensource github copyleft foss',
    phrases: ['open source', 'pull request', 'pull requests', 'free software'],
    thought: 'Open-source AI tools could give small teams the same time savings as large firms.', author: 'Ada Bell', x: 63, y: 12 },
  { title: 'Productivity', domain: 'Economics', keywords: 'productivity saves efficiency output work jobs labor economics',
    thought: 'Faster work can raise output targets before anyone gets an hour back.', author: 'Ira Lane', x: 79, y: 25 },
  { title: 'Ownership', domain: 'Economics', keywords: 'ownership owns own pay wages money income economics',
    thought: 'If workers own the tools, can they vote on how to divide the gains?', author: 'Noor Shah', x: 76, y: 72 },
  { title: 'Workweeks', domain: 'Society', keywords: 'work workweek workweeks hours week time society',
    thought: 'Could a shorter workweek turn time saved into a shared day off?', author: 'Sam West', x: 55, y: 87 },
  { title: 'Leisure', domain: 'Philosophy', keywords: 'leisure rest time philosophy relax relaxing relaxed relaxes relaxation unwind unwinding downtime hobbies recreation',
    thought: 'Time away from work has value even when we do nothing with it.', author: 'Mira Chen', x: 19, y: 75 },
]

type Example = { label: string, thought: string, subjects: Subject[] }
export const examples: [Example, ...Example[]] = [
  { label: 'AI and work', thought: sample, subjects },
  { label: 'City streets', thought: 'Should cities trade parking for trees?', subjects: [
    { title: 'Shade', domain: 'Climate', keywords: 'trees shade heat summer climate',
      thought: 'I walk three extra blocks in July to stay under the sycamores.', author: 'Jo Cruz', x: 21, y: 22 },
    { title: 'Stormwater', domain: 'Climate', keywords: 'trees rain stormwater flooding roots',
      thought: 'A tree pit could catch the rain that floods our corner every spring.', author: 'Malik Hill', x: 63, y: 12 },
    { title: 'Deliveries', domain: 'Commerce', keywords: 'parking deliveries freight loading shops',
      thought: 'My bakery gets flour at six. Could the bus lane take deliveries before rush hour?', author: 'Tess Park', x: 79, y: 25 },
    { title: 'Foot traffic', domain: 'Commerce', keywords: 'trade shops tradeoffs business walking',
      thought: 'People linger outside my shop in the shade. I would trade a space for that.', author: 'Eli Reed', x: 76, y: 72 },
    { title: 'Access', domain: 'Mobility', keywords: 'parking access mobility disability ramp',
      thought: 'The van needs room for a side ramp. A space two streets over leaves Dad stranded.', author: 'Ana Silva', x: 55, y: 87 },
    { title: 'Upkeep', domain: 'Government', keywords: 'cities city upkeep budget water',
      thought: 'Our block got twelve saplings and a single watering can. Who pays for year two?', author: 'Dev Roy', x: 19, y: 75 },
  ] },
  { label: 'School phones', thought: 'Would banning phones in school help kids focus?', subjects: [
    { title: 'Attention', domain: 'Learning', keywords: 'focus attention distractions learning',
      thought: 'Even with the sound off I keep wondering who texted me.', author: 'Lena Yu', x: 21, y: 22 },
    { title: 'Study tools', domain: 'Learning', keywords: 'phones tools study learning camera',
      thought: 'I photograph the board so I can follow the proof while my teacher talks.', author: 'Ben Fox', x: 63, y: 12 },
    { title: 'Enforcement', domain: 'Policy', keywords: 'banning ban rules enforcement policy',
      thought: 'I lost ten minutes of algebra today arguing over a phone in a pocket.', author: 'Rae Kim', x: 79, y: 25 },
    { title: 'Exceptions', domain: 'Policy', keywords: 'school rules exceptions health policy',
      thought: 'My glucose monitor sends alerts to my phone. I hate explaining that in every class.', author: 'Max Cole', x: 76, y: 72 },
    { title: 'Friendship', domain: 'Social life', keywords: 'kids friends friendship lunch',
      thought: 'By Friday we had a whole table playing cards at lunch again.', author: 'Liv Hall', x: 55, y: 87 },
    { title: 'Safety', domain: 'Family', keywords: 'phones safety family parents',
      thought: 'When the bus broke down, my daughter called before the school even knew.', author: 'Ali Day', x: 19, y: 75 },
  ] },
  { label: 'Ocean life', thought: 'Can fishing limits protect reefs and local jobs?', subjects: [
    { title: 'Recovery', domain: 'Ecology', keywords: 'reefs coral recovery fish ecology',
      thought: 'I want to see big fish back on the reef where I learned to dive.', author: 'Nia Wood', x: 21, y: 22 },
    { title: 'Warming', domain: 'Ecology', keywords: 'reefs warming heat ocean climate',
      thought: 'We closed our cove to boats and the coral still bleached in August.', author: 'Leo Sun', x: 63, y: 12 },
    { title: 'Income', domain: 'Economics', keywords: 'jobs income pay wages economics',
      thought: 'My crew needs a paycheck through spawning season. Could we hire them to count fish?', author: 'Bo Klein', x: 79, y: 25 },
    { title: 'Tourism', domain: 'Economics', keywords: 'local tourism visitors jobs economics',
      thought: 'Dive tours pay my rent, but the owner buys all our food overseas.', author: 'May Tan', x: 76, y: 72 },
    { title: 'Quotas', domain: 'Policy', keywords: 'limits quotas rules policy',
      thought: 'A catch cap still lets the biggest boats take the whole share in a week.', author: 'Vic Bell', x: 55, y: 87 },
    { title: 'Tradition', domain: 'Culture', keywords: 'fishing tradition food culture',
      thought: 'Grandma taught me to read the tide with a net in my hands. How do I pass that on?', author: 'Ren Diaz', x: 19, y: 75 },
  ] },
  { label: 'Family photos', thought: 'Who should keep family photos after we die?', subjects: [
    { title: 'Backups', domain: 'Technology', keywords: 'keep backups storage cloud technology',
      thought: 'I have three copies of the album. My kids have zero passwords.', author: 'Jan Wu', x: 21, y: 22 },
    { title: 'Formats', domain: 'Technology', keywords: 'photos formats film digital prints',
      thought: 'I can still hold a print from 1920. My wedding CD needs a drive I no longer own.', author: 'Tom Neal', x: 63, y: 12 },
    { title: 'Consent', domain: 'Ethics', keywords: 'photos consent privacy sharing ethics',
      thought: 'I sent that picture to my sister. I never agreed to a public archive.', author: 'Zoe Ali', x: 79, y: 25 },
    { title: 'Memory', domain: 'Ethics', keywords: 'die memory grief loss ethics',
      thought: 'Hearing my uncle laugh in a tiny video changed how I remembered him.', author: 'Ian Ford', x: 76, y: 72 },
    { title: 'Custody', domain: 'Law', keywords: 'keep custody rights law ownership',
      thought: 'Both twins want the original album with their dad’s handwriting on the back.', author: 'Sue Tran', x: 55, y: 87 },
    { title: 'History', domain: 'Culture', keywords: 'family history names culture archives',
      thought: 'Someone please name the women in the front row while Aunt Rose can still tell us.', author: 'Kit Shaw', x: 19, y: 75 },
  ] },
  { label: 'Live music', thought: 'Can cheap concert tickets keep live music alive?', subjects: [
    { title: 'Door sales', domain: 'Economics', keywords: 'tickets prices sales economics',
      thought: 'We sold out at ten dollars and still owed the sound engineer money.', author: 'Joan Lin', x: 21, y: 22 },
    { title: 'Bar tabs', domain: 'Economics', keywords: 'cheap drinks costs economics',
      thought: 'Low cover works for my bar on Fridays. An all-ages matinee is a different story.', author: 'Dan King', x: 63, y: 12 },
    { title: 'New fans', domain: 'Community', keywords: 'cheap fans access community',
      thought: 'A five-dollar show is how I found my favorite band by accident.', author: 'Ash Grant', x: 79, y: 25 },
    { title: 'Volunteers', domain: 'Community', keywords: 'keep volunteers community time',
      thought: 'I can work the door for a free seat. My friend on night shifts can’t.', author: 'Lou Dyer', x: 76, y: 72 },
    { title: 'Touring', domain: 'Travel', keywords: 'concert touring travel fuel',
      thought: 'One more sold-out room and we can afford the gas to get home.', author: 'Sol Ruiz', x: 55, y: 87 },
    { title: 'Rehearsal', domain: 'Arts', keywords: 'live music rehearsal arts practice',
      thought: 'I get paid for ninety minutes onstage. Where do the four rehearsals go?', author: 'Pia Singh', x: 19, y: 75 },
  ] },
]

export function match(text: string, subject: Subject) {
  const tokens = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
  const words = new Set(tokens)
  const normalized = text.toLowerCase().replace(/[\s\p{Pd}]+/gu, ' ').split(/[^\p{L}\p{N} ]+/u)
  return subject.keywords.split(' ').filter(word => words.has(word))
    .concat(subject.phrases?.filter(phrase => normalized.some(part => (` ${part} `).includes(` ${phrase} `))) ?? [])
}

export function search(text: string, pool: Subject[] = subjects) {
  const term = text.trim().toLowerCase()
  return pool.filter(s => [s.title, s.domain, s.keywords, s.thought, s.author]
    .some(value => value.toLowerCase().includes(term)))
}

export function duration(kind: 'first' | 'later' | 'explore', motion: boolean) {
  return motion ? { first: 5000, later: 1500, explore: 450 }[kind] : 0
}

export function nextAnimation(previous: { id: number } | undefined, ms: number) {
  return ms ? { ms, id: (previous?.id ?? 0) + 1 } : undefined
}

export function navigation(subjects: Subject[], thought: string, manual: Subject[], query: string) {
  const connected = subjects.filter(s => match(thought, s).length || manual.includes(s))
  const visible = search(query, subjects)
  const links = visible.filter(s => connected.includes(s))
  const ordered = [...links, ...visible.filter(s => !connected.includes(s))]
  return { ordered, links }
}

export function subjectLabel(subject: Subject, links: Subject[]) {
  return [subject.title, subject.domain, links.includes(subject) ? 'Connected' : 'Not connected'].join(', ')
}

export function arrowTarget(subjects: Subject[], current: Subject, key: string) {
  const index = subjects.indexOf(current)
  if (index < 0) return
  if (key === 'ArrowRight' || key === 'ArrowDown') return subjects[(index + 1) % subjects.length]
  if (key === 'ArrowLeft' || key === 'ArrowUp') return subjects[(index + subjects.length - 1) % subjects.length]
}
