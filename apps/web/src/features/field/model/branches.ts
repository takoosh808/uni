import type { Subject } from './sample'

const branches: Record<string, [string, string][]> = {
  AI: [
    ['Review', 'Who checks the answers that AI gives to customers?'],
    ['Training', 'How can new staff learn if AI does the simple tasks?'],
    ['Bias', 'Does the system give each applicant a fair chance?'],
    ['Errors', 'It took an hour to correct a report that AI wrote in a minute.'],
    ['Privacy', 'Can we remove patient names before we use this tool?'],
    ['Energy', 'How much power does it take to answer one question?'],
  ],
  'Open source': [
    ['Licenses', 'Can we sell a tool that uses this code?'],
    ['Support', 'Who answers questions after the last volunteer leaves?'],
    ['Funding', 'A small grant paid for six months of repairs.'],
    ['Security', 'Who can install a fix when the project leader is away?'],
    ['Credit', 'Our release notes now include the names of the testers.'],
    ['Hardware', 'Can a small team run this software on an old computer?'],
  ],
  Productivity: [
    ['Quality', 'We sent more orders this week. How many came back?'],
    ['Targets', 'When our team finished early, the manager set a higher goal.'],
    ['Meetings', 'One short note saved six people an hour.'],
    ['Focus', 'I finish more work when I turn off my phone.'],
    ['Delays', 'The form takes a minute. Approval still takes a week.'],
  ],
  Ownership: [
    ['Patents', 'Who owns an idea that I develop at home?'],
    ['Data', 'Can I take my records with me when I leave?'],
    ['Shares', 'Each worker owns a small part of our shop.'],
    ['Wages', 'Will a faster process increase our pay?'],
    ['Control', 'Who decides how the team uses the time it saves?'],
  ],
  Workweeks: [
    ['Shifts', 'Can we cover Friday with a shorter shift each day?'],
    ['Overtime', 'Do the calls after dinner count as work?'],
    ['Travel', 'A day at home saves me two hours on the train.'],
    ['Care', 'An early start lets me collect my son from school.'],
    ['Staffing', 'We need another nurse before we can reduce our hours.'],
  ],
  Leisure: [
    ['Rest', 'Why do I feel guilty when I take a nap?'],
    ['Music', 'I use my free hour to play the piano.'],
    ['Friends', 'A free day means more when my friends have it too.'],
    ['Play', 'My daughter taught me a new game after lunch.'],
    ['Outdoors', 'I can reach the park before sunset now.'],
  ],
}

export function neighbors(center: Subject, roots: Subject[]): Subject[] {
  const parent = roots.find(root => branches[root.title]?.some(([title]) => title === center.title))
  if (parent) return [parent]
  const children = branches[center.title]
  if (!children) return roots.filter(root => root.title !== center.title)
  return children.map(([title, thought], index) => {
    const { x, y } = roots[index] ?? center
    const author = roots.filter(root => root !== center)[index % (roots.length - 1)]?.author ?? center.author
    return { title, thought, author, x, y, domain: center.domain, keywords: title.toLowerCase() }
  })
}
