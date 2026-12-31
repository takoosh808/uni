import type { Subject } from './sample'

export interface Tap {
  subject: Subject
  time: number
}

export function activation(detail: number, touch: boolean, current: Tap, previous?: Tap) {
  if (detail === 0) return { action: 'details', tap: undefined }
  if (touch && previous?.subject === current.subject && current.time - previous.time < 400) {
    return { action: 'center', tap: undefined }
  }
  return { action: 'inspect', tap: touch ? current : undefined }
}
