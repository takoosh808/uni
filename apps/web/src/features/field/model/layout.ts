export function fitHeading(width: number, measure: (size: number) => number) {
  const budget = Math.max(146, Math.min(230, width * .23))
  let low = 18
  let high = Math.max(28, Math.min(66, Math.round(width * .052)))
  while (low < high) {
    const size = Math.ceil((low + high) / 2)
    if (measure(size) <= budget) low = size
    else high = size - 1
  }
  return low
}

export function graphHeight(centerHeight: number) {
  const half = centerHeight / 2
  return Math.ceil(Math.max((half + 52) / .25, (half + 32) / .22))
}
