import { neighbors } from '../apps/web/src/features/field/model/branches.ts'
import { activation } from '../apps/web/src/features/field/model/activation.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arrowTarget, navigation, subjectLabel, duration, examples, match, nextAnimation, sample, search, subjects } from '../apps/web/src/features/field/model/sample.ts'

import { fitHeading, graphHeight } from '../apps/web/src/features/field/model/layout.ts'

function connected(text) {
  return subjects.filter(subject => match(text, subject).length).map(subject => subject.title)
}

test('sample graph explains every edge with a shared term', () => {
  assert.deepEqual(connected(sample), subjects.map(subject => subject.title))
  assert.deepEqual(connected('AI! ai, work.'), ['AI', 'Productivity', 'Workweeks'])
  assert.deepEqual(connected('quartz, paid overtime'), [])
  assert.deepEqual(connected('AI helps me relax'), ['AI', 'Leisure'])
  assert.deepEqual(connected('Unwinding with open-source software'), ['Open source', 'Leisure'])
  assert.deepEqual(connected('open a source file'), [])
  assert.deepEqual(connected('open. Source unknown'), [])
  assert.deepEqual(connected('Artificial intelligence and relaxation'), ['AI', 'Leisure'])
  assert.deepEqual(connected('Machine learning'), ['AI'])
  assert.deepEqual(connected('free software'), ['Open source'])
  assert.deepEqual(connected(''), [])
})

test('search includes subject, domain, author and thought text', () => {
  for (const query of ['LEISURE', 'philosophy', 'Mira Chen', 'nothing with it']) {
    assert.deepEqual(search(query).map(s => s.title), ['Leisure'])
  }
  assert.deepEqual(search('quartz'), [])
})

test('motion preference applies to every bloom', () => {
  const kinds = ['first', 'later', 'explore']
  assert.deepEqual(kinds.map(kind => duration(kind, true)), [5000, 1500, 450])
  assert.deepEqual(kinds.map(kind => duration(kind, false)), [0, 0, 0])
})

test('consecutive submissions restart active animations even at the same duration', () => {
  const first = nextAnimation(undefined, 5000)
  const later = nextAnimation(first, 1500)
  const repeat = nextAnimation(later, 1500)
  assert.notEqual(first.id, later.id)
  assert.notEqual(later.id, repeat.id)
  assert.equal(repeat.ms, 1500)
  assert.equal(nextAnimation(repeat, 0), undefined)
})

test('heading uses the largest fitting size and keeps a readable floor', () => {
  assert.equal(fitHeading(390, size => size * 5), 28)
  assert.equal(fitHeading(800, size => size * 8), 23)
  assert.equal(fitHeading(320, size => size * 30), 18)
  assert.equal(fitHeading(1800, size => size * 2), 66)
})

test('graph clears every subject even for tall thoughts', () => {
  for (const height of [110, 235, 650, 1250]) {
    const graph = graphHeight(height)
    for (const { y, title } of subjects) {
      const clearance = graph * Math.abs(y - 50) / 100 - height / 2
      assert.ok(clearance >= (y < 50 ? 51 : 31), title)
    }
  }
})

test('each example has six distinct searchable connections with evidence', () => {
  assert.equal(new Set(examples.map(e => e.label)).size, 6)
  assert.equal(examples[0].thought, sample)
  const thoughts = new Set()
  for (const example of examples) {
    const group = example.subjects
    assert.equal(group.length, 6)
    assert.equal(new Set(group.map(s => s.title)).size, 6)
    for (const subject of group) {
      assert.ok(match(example.thought, subject).length, subject.title)
      assert.ok(subject.author && subject.domain && subject.thought)
      assert.deepEqual(search(subject.thought, group), [subject])
      thoughts.add(subject.thought)
    }
  }
  assert.equal(thoughts.size, 36)
})

test('navigation keeps connected subjects first and filters subjects and links together', () => {
  for (const example of examples) {
    const group = example.subjects
    const all = navigation(group, example.thought, [], '')
    assert.deepEqual(all, { ordered: group, links: group })
    const manual = group.at(-1)
    const partial = navigation(group, '', [manual], '')
    assert.deepEqual(partial.ordered, [manual, ...group.slice(0, -1)])
    assert.deepEqual(partial.links, [manual])
    assert.deepEqual(navigation(group, '', [manual], manual.thought), { ordered: [manual], links: [manual] })
    assert.deepEqual(navigation(group, '', [manual], group[0].thought), { ordered: [group[0]], links: [] })
    assert.deepEqual(navigation(group, example.thought, [], 'zzzzzz'), { ordered: [], links: [] })
  }
  const { ordered, links } = navigation(subjects, 'AI helps me relax', [], '')
  assert.deepEqual(links.map(s => s.title), ['AI', 'Leisure'])
  assert.deepEqual(ordered.slice(0, 2), links)
  assert.match(subjectLabel(ordered[0], links), /, Connected$/)
  assert.match(subjectLabel(ordered[2], links), /, Not connected$/)
})

test('graph arrows wrap in visible order and leave other keys alone', () => {
  const [first, last] = subjects
  const visible = [first, subjects[2], last]
  for (const key of ['ArrowRight', 'ArrowDown']) {
    assert.equal(arrowTarget(visible, last, key), first)
    assert.equal(arrowTarget(visible, first, key), subjects[2])
  }
  for (const key of ['ArrowLeft', 'ArrowUp']) {
    assert.equal(arrowTarget(visible, first, key), last)
  }
  assert.equal(arrowTarget([first], first, 'ArrowDown'), first)
  assert.equal(arrowTarget([], first, 'ArrowDown'), undefined)
  assert.equal(arrowTarget(visible, first, 'Tab'), undefined)
})

test('graph pointer selection stays in place and keyboard selection opens details', () => {
  const current = { subject: subjects[0], time: 1 }
  assert.equal(activation(1, false, current).action, 'inspect')
  assert.equal(activation(0, false, current).action, 'details')
})

test('a second tap centers only the same subject within the double tap interval', () => {
  const first = activation(1, true, { subject: subjects[0], time: 0 })
  assert.equal(first.action, 'inspect')
  const second = { subject: subjects[0], time: 200 }
  assert.deepEqual(activation(1, true, second, first.tap), { action: 'center', tap: undefined })
  assert.equal(activation(1, true, { ...second, subject: subjects[1] }, first.tap).action, 'inspect')
  assert.equal(activation(1, true, { ...second, time: 500 }, first.tap).action, 'inspect')
})

test('each AI and work subject has five or six children with a path back', () => {
  const titles = new Set(subjects.map(root => root.title))
  const children = subjects.flatMap(root => {
    const branch = neighbors(root, subjects)
    assert.ok([5, 6].includes(branch.length))
    assert.equal(new Set(branch.map(child => [child.x, child.y].join())).size, branch.length)
    for (const child of branch) {
      assert.ok(child.thought && child.author && !titles.has(child.title))
      titles.add(child.title)
      assert.deepEqual(neighbors(child, subjects), [root])
      assert.ok(search(child.title, branch).includes(child))
    }
    return branch
  })
  assert.equal(children.length, 32)
})
